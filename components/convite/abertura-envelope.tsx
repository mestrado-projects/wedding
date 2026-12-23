"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { Dragao } from "./dragao";
import styles from "./abertura-envelope.module.css";

gsap.registerPlugin(MotionPathPlugin);

type Fase = "fechado" | "abrindo" | "aberto";

// Camadas exportadas do PDF do convite impresso, na ordem em que aparecem
const TEXTOS = [
  "monograma",
  "frase",
  "yara",
  "e",
  "gustavo",
  "convidam",
  "data",
  "hora",
  "cerimonia",
  "recepcao",
] as const;

// Nomes sao revelados da esquerda para a direita, como se fossem escritos
const ESCRITOS = ["yara", "e", "gustavo"];

// Centro e largura dos dragoes dentro do forro (fracoes da largura e da altura da arte)
const FORRO = {
  a: { x: 355 / 1200, y: 603 / 750 },
  b: { x: 845 / 1200, y: 603 / 750 },
  largura: 300 / 1200,
};
const ALTURA_FORRO = 750 / 1200;

// Pose do dragao de asas fechadas: x e y em larguras do dragao, giro em graus
// (negativo levanta a cabeca, 0 = pose do desenho)
type Pose = { q: number; x: number; y: number; giro: number };

/** Interpola as poses com uma curva suave (Hermite), sem parar em nenhuma delas. */
function interpolarPose(poses: Pose[], q: number) {
  const i = Math.min(poses.length - 2, Math.max(0, poses.findIndex((pose) => pose.q >= q) - 1));
  const [a, b] = [poses[i], poses[i + 1]];
  const intervalo = b.q - a.q;
  const u = (q - a.q) / intervalo;
  const valor = (chave: "x" | "y" | "giro") => {
    const inclinacao = (n: number) => {
      if (n === poses.length - 1) return 0;
      const [antes, depois] = [poses[Math.max(0, n - 1)], poses[n + 1]];
      return (depois[chave] - antes[chave]) / (depois.q - antes.q);
    };
    return (
      a[chave] * (1 + 2 * u) * (1 - u) ** 2 +
      inclinacao(i) * intervalo * u * (1 - u) ** 2 +
      b[chave] * u * u * (3 - 2 * u) +
      inclinacao(i + 1) * intervalo * u * u * (u - 1)
    );
  };
  return { x: valor("x"), y: valor("y"), giro: valor("giro") };
}

// Area ocupada pelo texto no cartao, em fracoes da largura (o cartao mede 578 x 791)
const TEXTO = { largura: 452 / 578, altura: 598 / 578 };

// Onde o dragao de asas fechadas pousa, a partir da borda direita e do centro da folha
const POUSO_B = { x: -0.07, y: 0.42 };

// Tamanho maximo dos dragoes: maiores que isto, o traco e o recorte ficam aparentes
const LARGURA_MAXIMA = { a: 170, b: 112 };

export function AberturaEnvelope({ aoAbrir }: { aoAbrir: () => void }) {
  const cena = useRef<HTMLElement>(null);
  const contexto = useRef<gsap.Context | null>(null);
  const linha = useRef<gsap.core.Timeline | null>(null);
  const [fase, setFase] = useState<Fase>("fechado");

  useEffect(() => () => contexto.current?.revert(), []);

  const abrir = useCallback(() => {
    const raiz = cena.current;
    if (!raiz || contexto.current) return;
    setFase("abrindo");
    // O lacre fica desabilitado: sem foco nele, o teclado continua chegando a pagina
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

    contexto.current = gsap.context((self) => {
      const el = (nome: string) => raiz.querySelector<HTMLElement>(`[data-el="${nome}"]`)!;
      const texto = (nome: string) => raiz.querySelector<HTMLElement>(`[data-texto="${nome}"]`)!;

      const area = raiz.getBoundingClientRect();
      const env = el("envelope").getBoundingClientRect();
      const cartao = el("cartao");
      const larguraCartao = cartao.offsetWidth;
      const alturaCartao = cartao.offsetHeight;
      const w = env.width;
      const envX = env.left - area.left;
      const envY = env.top - area.top;

      // "Camera": a cena desce para dar espaco a aba e ao cartao
      const descida = w * 0.42;
      const escalaInicial = (w * 0.93) / larguraCartao;
      const alturaNoEnvelope = alturaCartao * escalaInicial;
      // Desce o bastante para o cartao sair inteiro sem deixar a tela
      const descidaFinal = Math.max(w * 0.62, alturaNoEnvelope + 12 - envY);
      const centroEnvelope = envY + env.height / 2;
      const centroCartao = centroEnvelope + descidaFinal - env.height / 2 - alturaNoEnvelope / 2;
      const alvoX = area.width / 2;
      const alvoY = el("alvo").getBoundingClientRect().top - area.top + alturaCartao / 2;

      // Depois do zoom a folha tem a largura do conteudo e segue para baixo com a rolagem
      const medida = el("folha-final").getBoundingClientRect();
      const folhaFinal = { left: medida.left - area.left, top: medida.top - area.top, width: medida.width, height: medida.height };
      const larguraFinal = Math.min(
        (folhaFinal.width * 0.88) / TEXTO.largura,
        (area.height * 0.74) / TEXTO.altura,
        900
      );
      const zoom = larguraFinal / larguraCartao;
      const centroY = folhaFinal.top + (area.height - folhaFinal.top) * 0.47;

      const dragaoA = el("dragao-a");
      const dragaoB = el("dragao-b");
      const orbita = el("orbita");
      const base = dragaoA.offsetWidth;
      const larguraB = Math.min(larguraCartao * 0.25, LARGURA_MAXIMA.b);
      const escalaB = larguraB / dragaoB.offsetWidth;
      // Na pagina aberta eles continuam nas bordas da folha
      const larguraFinalA = Math.min(folhaFinal.width * 0.38, LARGURA_MAXIMA.a);
      const larguraFinalB = Math.min(folhaFinal.width * 0.26, LARGURA_MAXIMA.b);
      const finalA = {
        x: Math.max(larguraFinalA * 0.5, folhaFinal.left + larguraFinalA * 0.34),
        y: folhaFinal.top + larguraFinalA * 0.42,
        scale: larguraFinalA / base,
      };
      const bordaFinal = folhaFinal.left + folhaFinal.width;
      const finalOrbita = {
        x: Math.min(bordaFinal, area.width - larguraFinalB * 0.5 + larguraCartao * -POUSO_B.x * (larguraFinalB / larguraB)),
        y: Math.min(area.height - larguraFinalB * 0.9, centroY + larguraFinal * 0.4),
        scale: larguraFinalB / larguraB,
      };
      gsap.set(orbita, finalOrbita);
      gsap.set(dragaoB, { x: POUSO_B.x * larguraCartao, y: 0, scale: escalaB });

      const asas = (dragao: HTMLElement) => ({
        perto: dragao.querySelector("[data-asa=perto]"),
        longe: dragao.querySelector("[data-asa=longe]"),
      });
      const baterAsas = (dragao: HTMLElement, duracao: number, fechamento: number, repeat: number) => {
        const config = { duration: duracao, ease: "sine.inOut", yoyo: true, repeat };
        const { perto, longe } = asas(dragao);
        return [
          gsap.fromTo(perto, { scaleY: 1.06, rotation: 2 }, { scaleY: fechamento, rotation: -7, ...config }),
          gsap.fromTo(longe, { scaleY: 1.06, rotation: -2 }, { scaleY: fechamento, rotation: 6, ...config }),
        ];
      };

      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const terminar = () => {
        setFase("aberto");
        aoAbrir();
        if (reduzido) return;
        // Respiracao lenta, sem pedir atencao
        self.add(() => {
          gsap.to(dragaoA, { y: "-=5", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
          gsap.to(dragaoB, { rotation: 2.5, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
          baterAsas(dragaoA, 1.3, 0.8, -1);
        });
      };

      if (reduzido) {
        gsap.set(["envelope", "lacre", "dica"].map(el), { autoAlpha: 0 });
        gsap.set(el("folha"), { ...folhaFinal, zIndex: 6, autoAlpha: 1 });
        gsap.set(el("cartao-camada"), { zIndex: 6, autoAlpha: 1 });
        gsap.set(cartao, { x: alvoX, y: centroY, scale: zoom });
        gsap.set(el("papel"), { autoAlpha: 0 });
        gsap.set(TEXTOS.map(texto), { opacity: 1, clipPath: "none" });
        gsap.set(dragaoA, { ...finalA, autoAlpha: 1 });
        gsap.set(orbita, { ...finalOrbita, zIndex: 8, autoAlpha: 1 });
        terminar();
        return;
      }

      const forroTopo = envY + descida - w * ALTURA_FORRO;
      const noForro = (d: { x: number; y: number }) => ({ x: envX + d.x * w, y: forroTopo + d.y * w * ALTURA_FORRO });
      const saidaA = noForro(FORRO.a);
      const saidaB = noForro(FORRO.b);

      gsap.set(cartao, { x: alvoX, y: centroEnvelope, scale: escalaInicial });
      gsap.set(el("cartao-camada"), { autoAlpha: 1 });
      const escalaForro = (w * FORRO.largura) / base;
      const parceiro = el("dragao-c");
      gsap.set(dragaoA, { ...saidaA, scale: escalaForro });
      gsap.set(parceiro, { ...saidaB, scale: escalaForro });

      const partes = [el("fundo"), el("aba-camada"), el("bolso")];
      const tl = gsap.timeline({ onComplete: terminar });
      linha.current = tl;

      // 1. O lacre cede, solta e cai sobre a mesa
      tl.to(el("dica"), { autoAlpha: 0, duration: 0.25 }, 0)
        .to(el("lacre"), { scale: 0.92, duration: 0.14, ease: "power2.in" }, 0)
        .to(el("lacre"), { scale: 1.16, rotation: 7, duration: 0.26, ease: "power2.out" })
        .to(el("lacre"), {
          x: w * 0.36,
          y: env.height * 0.4 + descida,
          rotation: 38,
          scale: 0.94,
          duration: 0.62,
          ease: "power2.in",
        })
        .to(el("lacre"), { rotation: 34, duration: 0.3, ease: "power1.out" });

      // 2. A aba abre e mostra o forro
      tl.addLabel("aba", 0.72)
        .to(partes, { y: descida, duration: 1.2, ease: "power2.inOut" }, "aba")
        .to(cartao, { y: `+=${descida}`, duration: 1.2, ease: "power2.inOut" }, "aba")
        .to(el("aba"), { rotationX: 90, duration: 0.55, ease: "power1.in" }, "aba")
        .set(el("aba-camada"), { zIndex: 1 })
        .to(el("aba"), { rotationX: 180, duration: 0.65, ease: "power2.out" });

      // 3. Os dois dragoes se soltam da estampa, um para cada lado
      const voo = "aba+=1.45";
      const fuga = (saida: { x: number; y: number }, sentido: 1 | -1) => {
        const x = (fracao: number) => (sentido === 1 ? area.width * fracao : area.width * (1 - fracao));
        return {
          motionPath: {
            path: [
              saida,
              { x: x(0.42), y: saida.y - w * 0.4 },
              { x: x(0.72), y: saida.y - w * 0.28 },
              { x: x(1) + sentido * w * 0.6, y: saida.y - w * 0.75 },
            ],
            curviness: 1.3,
          },
          scale: finalA.scale,
          rotation: -10 * sentido,
          duration: 1.7,
          ease: "power1.in",
        };
      };
      tl.set([dragaoA, parceiro], { autoAlpha: 1 }, voo)
        .set(el("forro-dragoes"), { opacity: 0 }, voo)
        .add(baterAsas(dragaoA, 0.24, 0.3, 11), voo)
        .add(baterAsas(parceiro, 0.22, 0.3, 11), voo)
        .to(dragaoA, fuga(saidaA, 1), voo)
        .to(parceiro, fuga(saidaB, -1), `${voo}+=0.22`);

      // 4. O cartao sobe, sai do envelope e vem para a frente
      tl.addLabel("sobe", "aba+=2.25")
        .to(partes, { y: descidaFinal, duration: 1.2, ease: "power2.inOut" }, "sobe")
        .to(el("lacre"), { y: `+=${descidaFinal - descida}`, duration: 1.2, ease: "power2.inOut" }, "sobe")
        .to(cartao, { y: centroCartao, duration: 1.2, ease: "power2.inOut" }, "sobe")
        .set(el("cartao-camada"), { zIndex: 6 })
        .addLabel("frente", "sobe+=1.2")
        .to(cartao, { y: alvoY, scale: 1, duration: 1.25, ease: "power3.inOut" }, "frente")
        .to(el("cartao-sombra"), { opacity: 1, duration: 1.1 }, "frente")
        .to([...partes, el("lacre")], { y: `+=${w * 0.3}`, duration: 1.25, ease: "power3.inOut" }, "frente");

      // 5. O texto aparece; os nomes se escrevem
      let t = 0.75;
      TEXTOS.forEach((nome) => {
        const escrito = ESCRITOS.includes(nome);
        const duracao = nome === "e" ? 0.25 : escrito ? 0.8 : 0.6;
        tl.set(texto(nome), { opacity: escrito ? 1 : 0 }, `frente+=${t}`);
        if (escrito) {
          tl.fromTo(
            texto(nome),
            { clipPath: `inset(0% ${nome === "yara" ? 85 : nome === "e" ? 44 : 38}% 0% 0%)` },
            {
              clipPath: `inset(0% ${nome === "yara" ? 42 : nome === "e" ? 36 : 0}% 0% 0%)`,
              duration: duracao,
              ease: "sine.inOut",
            },
            `frente+=${t}`
          );
          t += duracao * 0.92;
          return;
        }
        tl.to(texto(nome), { opacity: 1, duration: duracao, ease: "sine.out" }, `frente+=${t}`);
        t += nome === "frase" ? 0.45 : 0.24;
      });

      // 6. A folha cresce ate a largura do conteudo e vira a pagina
      const folhaInicial = {
        left: alvoX - larguraCartao / 2,
        top: alvoY - alturaCartao / 2,
        width: larguraCartao,
        height: alturaCartao,
      };
      const crescer = { duration: 1.9, ease: "power2.inOut" };
      tl.addLabel("zoom", "-=0.2")
        .set(el("folha"), { autoAlpha: 1, zIndex: 6, ...folhaInicial }, "zoom")
        .set(el("papel"), { autoAlpha: 0 }, "zoom")
        .set(el("cartao-sombra"), { opacity: 0 }, "zoom")
        .to(el("folha"), { ...folhaFinal, ...crescer }, "zoom")
        .to(cartao, { y: centroY, scale: zoom, ...crescer }, "zoom");

      // 7. Enquanto isso os dragoes voltam, sempre do mesmo tamanho, e voam direto ao destino: a folha
      // e que cresce por baixo deles. Um chega pela esquerda...
      tl.set(dragaoA, { x: -base * 0.6, y: finalA.y + area.height * 0.3, rotation: 10 }, "zoom-=0.6")
        .add(baterAsas(dragaoA, 0.3, 0.4, 7), "zoom-=0.6")
        .to(
          dragaoA,
          {
            motionPath: {
              path: [
                { x: finalA.x - larguraFinalA * 0.55, y: finalA.y + area.height * 0.1 },
                { x: finalA.x, y: finalA.y },
              ],
              curviness: 1.2,
            },
            rotation: 0,
            duration: 2.4,
            ease: "sine.out",
          },
          "zoom-=0.6"
        );

      // ...o outro passa por tras da folha...
      tl.set(parceiro, { zIndex: 5, x: area.width + base * 0.6, y: alvoY - alturaCartao * 0.15, rotation: 8 }, "zoom-=2.1")
        .add(baterAsas(parceiro, 0.26, 0.35, 5), "zoom-=2.1")
        .to(parceiro, { x: alvoX, y: alvoY + alturaCartao * 0.12, duration: 1.2, ease: "sine.out" }, "zoom-=2.1")
        .set(parceiro, { autoAlpha: 0 }, "zoom-=0.8");

      // ...e sai de asas fechadas: de cabeca, na horizontal, curvando na direcao do focinho ate pousar.
      const emLarguras = (x: number) => (x - finalOrbita.x) / larguraFinalB;
      const bordaInicial = emLarguras(alvoX + larguraCartao / 2);
      const pousoB = (POUSO_B.x * larguraCartao) / larguraB;
      const fora = bordaInicial + 0.64;
      const poses: Pose[] = [
        // Mais inclinado que uns 20 graus, a ponta da cauda sairia antes da cabeca
        { q: 0, x: bordaInicial - 0.8, y: -0.4, giro: -20 },
        { q: 0.2, x: bordaInicial - 0.08, y: -0.5, giro: -19 },
        { q: 0.42, x: fora, y: -0.36, giro: -9 },
        { q: 0.76, x: pousoB + (fora - pousoB) * 0.25, y: -0.07, giro: 6 },
        { q: 1, x: pousoB, y: 0, giro: 0 },
      ];
      const mergulho = { q: 0 };
      const mergulhar = () => {
        const { x, y, giro } = interpolarPose(poses, mergulho.q);
        gsap.set(dragaoB, { x: x * larguraB, y: y * larguraB, rotation: giro });
        // Na terceira pose ele esta inteiro fora da folha: passar para a frente nao aparece
        gsap.set(orbita, { zIndex: mergulho.q < poses[2].q ? 5 : 8 });
      };
      tl.set(orbita, { autoAlpha: 1, zIndex: 5 }, "zoom-=0.7").to(
        mergulho,
        { q: 1, duration: 2.5, ease: "sine.out", onStart: mergulhar, onUpdate: mergulhar },
        "zoom-=0.7"
      );
    }, raiz);
  }, [aoAbrir]);

  const desfazer = useCallback(() => {
    contexto.current?.revert();
    contexto.current = null;
    linha.current = null;
  }, []);

  // As posicoes sao medidas em pixels: ao girar o celular, refaz a cena ja aberta.
  // So a largura importa, pois a barra de endereco muda a altura ao rolar.
  useEffect(() => {
    let largura = window.innerWidth;
    const aoRedimensionar = () => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      if (!contexto.current) return;
      desfazer();
      abrir();
      linha.current?.progress(1);
    };
    window.addEventListener("resize", aoRedimensionar);
    return () => window.removeEventListener("resize", aoRedimensionar);
  }, [abrir, desfazer]);

  // Atalho discreto: Enter ou Esc vai direto para o convite aberto
  useEffect(() => {
    if (fase !== "abrindo") return;
    const aoTeclar = (evento: KeyboardEvent) => {
      // Segurar o Enter que abriu o envelope nao conta
      if (evento.repeat || (evento.key !== "Enter" && evento.key !== "Escape")) return;
      evento.preventDefault();
      linha.current?.progress(1);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [fase]);

  return (
    <section ref={cena} className={styles.cena} data-fase={fase}>
      {/* Pelo teclado e leitor de tela, quem abre e o botao do lacre */}
      <div data-el="envelope" className={styles.envelope} onClick={abrir}>
        <div data-el="fundo" className={styles.fundo} />

        <div data-el="aba-camada" className={styles.abaCamada}>
          <div data-el="aba" className={styles.aba}>
            <svg className={styles.abaFrente} viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="luz-aba" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#6a121b" />
                  <stop offset="1" stopColor="#841c27" />
                </linearGradient>
              </defs>
              <path d="M0 0H100L53.5 61.4Q50 64.6 46.5 61.4Z" fill="url(#luz-aba)" />
              <path d="M0 0L46.5 61.4Q50 64.6 53.5 61.4L100 0" fill="none" stroke="#a8404a" strokeWidth=".35" />
            </svg>
            <div className={styles.abaVerso}>
              <div className={styles.forro}>
                <div data-el="forro-dragoes" className={styles.forroDragoes} />
              </div>
            </div>
          </div>
        </div>

        <svg data-el="bolso" className={styles.bolso} viewBox="0 0 100 136" aria-hidden="true">
          <defs>
            <linearGradient id="luz-bolso" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7d1822" />
              <stop offset="1" stopColor="#661019" />
            </linearGradient>
          </defs>
          <path d="M0 0L50 56L100 0V136H0Z" fill="url(#luz-bolso)" />
          <path d="M0 136L46 64Q50 59 54 64L100 136Z" fill="#7a1721" />
          <path d="M0 136L46 64Q50 59 54 64L100 136" fill="none" stroke="#4d0b12" strokeOpacity=".55" strokeWidth=".5" />
          <path d="M0 0L50 56L100 0" fill="none" stroke="#9c3640" strokeWidth=".4" />
        </svg>
      </div>

      <div data-el="folha-final" className={styles.folhaFinal} aria-hidden="true" />
      <div data-el="folha" className={styles.folha} />
      <div data-el="cartao-camada" className={styles.cartaoCamada}>
        <article data-el="cartao" className={styles.cartao}>
          <div data-el="cartao-sombra" className={styles.cartaoSombra} />
          <div data-el="papel" className={styles.papel} />
          <div className="sr-only">
            <h1>Yara e Gustavo</h1>
            <p>O amor nos trouxe até aqui. Yara e Gustavo têm a alegria de convidar para a celebração do seu casamento.</p>
            <p>29 de maio de 2027, sábado, às 15h00.</p>
            <p>Cerimônia: Igreja Faheína. Recepção: Colmeia Chalés.</p>
          </div>
          {TEXTOS.map((nome) => (
            <img key={nome} data-texto={nome} className={styles.texto} src={`/convite/texto-${nome}.svg`} alt="" />
          ))}
        </article>
      </div>
      <div data-el="alvo" className={styles.alvo} aria-hidden="true" />

      <button
        type="button"
        data-el="lacre"
        className={styles.lacre}
        onClick={abrir}
        disabled={fase !== "fechado"}
        aria-label="Abrir o convite"
      >
        <img src="/convite/lacre.webp" alt="" draggable={false} />
      </button>
      <p data-el="dica" className={styles.dica}>
        Toque no envelope para abrir
      </p>

      <div data-el="dragao-a" className={styles.dragao} aria-hidden="true">
        <Dragao voando={false} />
      </div>
      <div data-el="dragao-c" className={styles.dragao} aria-hidden="true">
        <div className={styles.espelhado}>
          <Dragao voando={false} />
        </div>
      </div>
      <div data-el="orbita" className={styles.orbita} aria-hidden="true">
        <img data-el="dragao-b" className={styles.dragaoB} src="/convite/dragao-b.webp" alt="" />
      </div>

      {fase === "aberto" && (
        <a href="#programacao" className={styles.seguir}>
          Veja como será o fim de semana
        </a>
      )}
    </section>
  );
}
