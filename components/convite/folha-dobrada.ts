import styles from "./abertura-envelope.module.css";

type Opcoes = {
  raiz: HTMLElement;
  largura: number;
  /** Altura de cada parte entre duas dobras */
  parte: number;
  /** Partes abaixo do convite */
  quantas: number;
  convite: HTMLElement;
  posicaoConvite: { x: number; y: number; escala: number };
  secoes: HTMLElement[];
};

/**
 * Monta a folha dobrada em sanfona. Cada parte mostra uma fatia do conteudo real e fica presa na borda
 * da anterior, entao basta girar uma para levar junto todas as de baixo.
 */
export function montarFolha({ raiz, largura, parte, quantas, convite, posicaoConvite, secoes }: Opcoes) {
  raiz.replaceChildren();
  raiz.style.width = `${largura}px`;
  raiz.style.height = `${parte}px`;

  const criar = (classe: string, pai: HTMLElement) => {
    const div = document.createElement("div");
    div.className = classe;
    pai.append(div);
    return div;
  };

  const criarParte = (pai: HTMLElement) => {
    const el = criar(styles.parte, pai);
    criar(styles.parteSombra, el);
    const frente = criar(styles.parteFrente, el);
    const conteudo = criar(styles.parteConteudo, frente);
    const luzFrente = criar(styles.parteLuz, frente);
    const verso = criar(styles.parteVerso, el);
    const luzVerso = criar(styles.parteLuz, verso);
    return { el, conteudo, luzes: [luzFrente, luzVerso] };
  };

  const meio = criarParte(raiz);
  const capa = criarParte(meio.el);
  capa.el.dataset.capa = "";

  [capa, meio].forEach(({ conteudo }, i) => {
    const copia = convite.cloneNode(true) as HTMLElement;
    copia.removeAttribute("data-el");
    copia.querySelector(".sr-only")?.remove();
    const { x, y, escala } = posicaoConvite;
    copia.style.cssText = `visibility:inherit;transform:translate(${x}px,${y - i * parte}px) scale(${escala})`;
    conteudo.append(copia);
  });

  // Cada parte recebe so as secoes que passam por ela, deslocadas para mostrar a fatia certa
  const medidas = secoes.map((secao) => ({ secao, topo: secao.offsetTop, fim: secao.offsetTop + secao.offsetHeight }));
  const copiarFatia = (conteudo: HTMLElement, inicio: number) => {
    medidas.forEach(({ secao, topo, fim }) => {
      if (fim <= inicio || topo >= inicio + parte) return;
      const caixa = criar(styles.parteSecoes, conteudo);
      const copia = secao.cloneNode(true) as HTMLElement;
      copia.removeAttribute("id");
      copia.querySelectorAll("[data-fora-da-dobra]").forEach((el) => el.remove());
      copia.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      copia.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
      caixa.style.transform = `translateY(${topo - inicio}px)`;
      caixa.append(copia);
    });
  };

  let anterior = meio;
  const partes = Array.from({ length: quantas }, (_, i) => {
    const atual = criarParte(anterior.el);
    copiarFatia(atual.conteudo, i * parte);
    anterior = atual;
    // Sanfona: uma dobra para tras, a seguinte para a frente
    return { ...atual, sentido: i % 2 === 0 ? -1 : 1 };
  });

  const angulos = { capa: 180, partes: partes.map(() => ({ giro: 180 })) };

  const posicionar = ({ el, luzes }: { el: HTMLElement; luzes: HTMLElement[] }, giro: number, sentido: number, frente: number) => {
    // Dobradas, as partes ficam a um pixel uma da outra, como folhas empilhadas
    el.style.transform = `translateZ(${(frente * giro) / 180}px) rotateX(${sentido * giro}deg)`;
    const sombra = Math.sin((giro * Math.PI) / 180) * 0.3;
    luzes.forEach((luz) => (luz.style.opacity = `${sombra}`));
  };

  const desenhar = () => {
    posicionar(capa, angulos.capa, -1, 1);
    partes.forEach((atual, i) => {
      const { giro } = angulos.partes[i];
      posicionar(atual, giro, atual.sentido, atual.sentido);
      // Enquanto esta toda dobrada, nao ha o que ver dela
      atual.el.style.visibility = giro === 180 ? "hidden" : "inherit";
    });
  };
  desenhar();

  return { angulos, desenhar };
}
