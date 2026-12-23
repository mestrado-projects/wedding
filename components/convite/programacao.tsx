"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Dragao } from "./dragao";
import styles from "./convite.module.css";

type Parada = { hora: string; titulo: string; local?: string; nota?: string; imagem: string; mapa?: string };

const MAPA_IGREJA = "https://maps.app.goo.gl/UXjKCRoWfGLNxmh77";
const MAPA_HOTEL = "https://maps.app.goo.gl/bi8Tc2exCACr92Tq6";

const DIAS: Array<{ dia: string; semana: string; paradas: Parada[] }> = [
  {
    dia: "Dia 29",
    semana: "Sábado",
    paradas: [
      {
        hora: "15h",
        titulo: "Cerimônia",
        local: "Igreja Faheína",
        // O mapa abre com o nome da capela, que fica dentro da chacara
        nota: "No mapa, Capela São Pedro e São Paulo Apóstolo",
        imagem: "igreja",
        mapa: MAPA_IGREJA,
      },
      { hora: "17h", titulo: "Recepção", local: "Hotel Colmeia Chalés", imagem: "hotel", mapa: MAPA_HOTEL },
    ],
  },
  {
    dia: "Dia 30",
    semana: "Domingo",
    paradas: [
      { hora: "08h", titulo: "Café da manhã", imagem: "cafe-bolo" },
      { hora: "12h", titulo: "Churrasco com música", imagem: "violao" },
      { hora: "19h", titulo: "Vinho, petisco e jogos", imagem: "vinho" },
    ],
  },
  {
    dia: "Dia 31",
    semana: "Segunda",
    paradas: [
      { hora: "08h", titulo: "Café da manhã", imagem: "cafe-croissant" },
      { hora: "até 12h", titulo: "Checkout", imagem: "aviao" },
    ],
  },
];

// Topo da secao, em fracao da altura da tela, a partir do qual o titulo ja foi visto e o dragao entra
const ENTRADA = 0.18;

export function Programacao() {
  const percurso = useRef<HTMLDivElement>(null);
  const linha = useRef<SVGPathElement>(null);
  const rastro = useRef<SVGPathElement>(null);
  const dragao = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = percurso.current;
    const caminho = linha.current;
    const mascara = rastro.current;
    const voador = dragao.current;
    if (!area || !caminho || !mascara || !voador) return;

    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const direcao = voador.firstElementChild as HTMLElement;
    let tabela: Array<{ x: number; y: number; s: number }> = [];
    let total = 0;
    let lado = 1;
    let xAnterior = 0;
    let xFora = 0;
    let inicio = 0;
    // `fora` leva o dragao do percurso (0) ate depois da borda esquerda da tela (1)
    const estado = { y: 0 };
    const saida = { fora: 1, dy: 0 };
    let trecho: "antes" | "percurso" | "depois" = "antes";
    let entrouPor: "antes" | "depois" = "antes";

    // O caminho passa pelo centro de cada parada; y sempre cresce, entao a rolagem define a posicao
    const medir = () => {
      const base = area.getBoundingClientRect();
      const pontos = [...area.querySelectorAll<HTMLElement>("[data-ponto]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
      });
      // Ele chega ja perto da primeira parada, sem cobrir o nome do dia
      inicio = pontos[0].y + (pontos[1].y - pontos[0].y) * 0.75;
      xFora = -base.left - direcao.offsetWidth * 0.75;
      const d = pontos.reduce((acumulado, p, i) => {
        if (i === 0) return `M${p.x} ${p.y}`;
        const anterior = pontos[i - 1];
        const meio = (anterior.y + p.y) / 2;
        return `${acumulado}C${anterior.x} ${meio} ${p.x} ${meio} ${p.x} ${p.y}`;
      }, "");
      caminho.setAttribute("d", d);
      mascara.setAttribute("d", d);
      total = caminho.getTotalLength();
      mascara.style.strokeDasharray = `${total}`;
      tabela = Array.from({ length: 161 }, (_, i) => {
        const s = (total * i) / 160;
        const p = caminho.getPointAtLength(s);
        return { x: p.x, y: p.y, s };
      });
      xAnterior = NaN;
      desenhar();
    };

    const desenhar = () => {
      if (!tabela.length) return;
      const i = Math.max(1, tabela.findIndex((p) => p.y >= estado.y));
      const fim = estado.y >= tabela[tabela.length - 1].y;
      const a = fim ? tabela[tabela.length - 2] : tabela[i - 1];
      const b = fim ? tabela[tabela.length - 1] : tabela[i];
      const t = fim ? 1 : Math.max(0, Math.min(1, (estado.y - a.y) / (b.y - a.y || 1)));
      const { fora, dy } = saida;
      const caminhoX = a.x + (b.x - a.x) * t;
      const x = caminhoX + (xFora - caminhoX) * fora;
      const y = a.y + (b.y - a.y) * t + dy * fora;
      // O tracejado so comeca quando ele chega, e fica inteiro depois que ele vai embora
      const visto = reduzido ? total : (a.s + (b.s - a.s) * t) * (entrouPor === "antes" ? 1 - fora : 1);
      mascara.style.strokeDashoffset = `${total - visto}`;
      gsap.set(voador, { x, y, rotation: -8 * fora * lado, autoAlpha: reduzido || fora === 1 ? 0 : 1 });

      // Olha sempre para onde voa, inclusive quando a pessoa rola para cima
      if (Number.isNaN(xAnterior) || (x - xAnterior) * lado > 0) xAnterior = x;
      if ((xAnterior - x) * lado > 12) {
        lado = -lado;
        xAnterior = x;
        gsap.to(direcao, { scaleX: lado, duration: 0.45, ease: "power2.out", overwrite: true });
      }
    };

    // Espera a pessoa passar pelo titulo para entrar, e vai embora depois da ultima parada
    const mudarTrecho = (novo: typeof trecho) => {
      if (novo === trecho) return;
      const parado = saida.fora === 0 || saida.fora === 1;
      const lateral = novo === "percurso" ? trecho : novo;
      trecho = novo;
      if (lateral !== "percurso") {
        entrouPor = lateral;
        if (parado) saida.dy = lateral === "antes" ? 40 : -140;
      }
      const chegando = novo === "percurso";
      gsap.to(saida, {
        fora: chegando ? 0 : 1,
        duration: chegando ? 1.7 : 1.4,
        ease: chegando ? "sine.out" : "sine.in",
        overwrite: true,
        onUpdate: desenhar,
      });
    };

    const seguir = (duracao: number) => {
      if (!tabela.length) return;
      const topo = area.parentElement!.getBoundingClientRect().top;
      const entrada = window.innerHeight * ENTRADA;
      // Entra pela primeira parada e alcanca o meio da tela aos poucos, sem pular paradas
      const alvo = Math.min(
        window.innerHeight * 0.52 - area.getBoundingClientRect().top,
        inicio + Math.max(0, entrada - topo) * 0.8
      );
      const ultimo = tabela[tabela.length - 1].y;
      const y = Math.max(inicio, Math.min(ultimo, alvo));
      gsap.to(estado, { y, duration: duracao, ease: "power2.out", overwrite: true, onUpdate: desenhar });
      mudarTrecho(topo > entrada ? "antes" : alvo > ultimo + 40 ? "depois" : "percurso");
    };
    const aoRolar = () => seguir(0.7);

    const observador = new ResizeObserver(() => {
      medir();
      if (!reduzido) seguir(0);
    });
    observador.observe(area);
    if (!reduzido) window.addEventListener("scroll", aoRolar, { passive: true });

    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", aoRolar);
      gsap.killTweensOf([estado, saida, direcao]);
    };
  }, []);

  let indice = 0;

  return (
    <section id="programacao" className={styles.programacao}>
      <h2 className={styles.titulo}>
        Weekend <span>Details</span>
      </h2>
      <p className={styles.chamada}>Um fim de semana para celebrar.</p>

      <div ref={percurso} className={styles.percurso}>
        <svg className={styles.linha} data-fora-da-dobra aria-hidden="true">
          <mask id="rastro" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <path ref={rastro} fill="none" stroke="#fff" strokeWidth="12" />
          </mask>
          <path ref={linha} fill="none" stroke="#73141d" strokeWidth="1.5" strokeDasharray="7 7" mask="url(#rastro)" />
        </svg>

        {DIAS.map(({ dia, semana, paradas }) => (
          <Fragment key={dia}>
            <h3 className={styles.dia}>
              <span data-ponto>
                {dia}, {semana.toLowerCase()}
              </span>
            </h3>
            <ol className={styles.paradas}>
              {paradas.map((parada) => {
                const invertida = indice++ % 2 === 1;
                return (
                  <li key={parada.hora + parada.titulo} className={styles.parada} data-invertida={invertida}>
                    <div data-ponto className={styles.paradaImagem}>
                      <img src={`/convite/il-${parada.imagem}.webp`} alt="" />
                    </div>
                    <div className={styles.paradaTexto}>
                      <p className={styles.hora}>{parada.hora}</p>
                      <h4>{parada.titulo}</h4>
                      {parada.local && <p>{parada.local}</p>}
                      {parada.nota && <p className={styles.nota}>{parada.nota}</p>}
                      {parada.mapa && (
                        <a href={parada.mapa} target="_blank" rel="noreferrer">
                          Ver no mapa
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Fragment>
        ))}

        <div ref={dragao} className={styles.voador} data-fora-da-dobra aria-hidden="true">
          <div>
            <Dragao />
          </div>
        </div>
      </div>
    </section>
  );
}
