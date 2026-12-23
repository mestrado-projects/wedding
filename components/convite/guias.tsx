import styles from "./convite.module.css";

/** Borda superior a partir do Rio Grande do Norte (mala e dress code ficam lisos, como no impresso): faixa vinho com o arabesco do save the date. */
export function Coroa({ motivo, lado }: { motivo: "caju" | "dalia"; lado: "esquerda" | "direita" }) {
  return (
    <div className={styles.coroa} aria-hidden="true">
      <svg viewBox="0 0 1200 90" preserveAspectRatio="xMidYMax slice">
        <path
          d="M-2000 0H3200V70H860C760 70 730 44 660 40C630 38 612 26 600 8C588 26 570 38 540 40C470 44 440 70 340 70H-2000Z"
          transform="translate(0 0)"
        />
        <path
          className={styles.coroaFio}
          d="M-2000 80H336C444 80 476 54 544 50C574 48 590 38 600 24C610 38 626 48 656 50C724 54 756 80 864 80H3200"
        />
      </svg>
      <img
        className={styles.coroaMotivo}
        data-lado={lado}
        src={`/convite/motivo-${motivo}.webp`}
        alt=""
      />
    </div>
  );
}

const MALA = [
  { imagem: "roupas", texto: "Roupas leves e roupas de banho" },
  { imagem: "protetor", texto: "Protetor solar e óculos de sol" },
  { imagem: "sandalias", texto: "Sandálias confortáveis" },
  { imagem: "casaco", texto: "Um casaquinho leve para a noite" },
];

export function GuiaDaMala() {
  return (
    <section className={`${styles.folha} ${styles.lisa} ${styles.areia}`}>
      <h2 className={styles.titulo}>
        Mini guia da <span>Mala</span>
      </h2>
      <p className={styles.chamada}>
        Natal em maio costuma ter dias quentes e noites com vento de praia. Na mala, sugerimos:
      </p>
      <ul className={styles.mala}>
        {MALA.map(({ imagem, texto }) => (
          <li key={imagem}>
            <img src={`/convite/il-${imagem}.webp`} alt="" loading="lazy" />
            <p>{texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const EVITAR = [
  {
    quem: "Mulheres, evitem",
    cores: [
      { nome: "Branco", valor: "#ffffff" },
      { nome: "Vinho", valor: "#3f1418" },
      { nome: "Vermelho", valor: "#73141d" },
      { nome: "Preto", valor: "#000000" },
    ],
  },
  {
    quem: "Homens, evitem",
    cores: [
      { nome: "Bege", valor: "#f0ebdc" },
      { nome: "Preto", valor: "#000000" },
    ],
  },
];

export function DressCode() {
  return (
    <section className={`${styles.folha} ${styles.lisa}`}>
      <h2 className={styles.titulo}>
        Dress <span>Code</span>
      </h2>
      <p className={styles.chamada}>
        Sugerimos esporte fino, com uma produção elegante e confortável para a noite.
      </p>
      <div className={styles.looks}>
        <figure>
          <img src="/convite/il-look-formal.webp" alt="Vestido longo azul e terno cinza com camisa branca" loading="lazy" />
          <figcaption>Look formal</figcaption>
        </figure>
        <figure>
          <img src="/convite/il-look-esporte.webp" alt="Vestido longo amarelo e camisa polo com calça social" loading="lazy" />
          <figcaption>Esporte fino</figcaption>
        </figure>
      </div>
      <p className={styles.chamada}>Para preservar a harmonia visual, pedimos:</p>
      <div className={styles.evitar}>
        {EVITAR.map(({ quem, cores }) => (
          <div key={quem}>
            <h3>{quem}</h3>
            <ul>
              {cores.map(({ nome, valor }) => (
                <li key={nome}>
                  <span style={{ background: valor }} />
                  {nome}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* O impresso fecha o cartao com o monograma */}
      <img
        className={styles.monograma}
        src="/convite/texto-monograma.svg#svgView(viewBox(296,119,51,78))"
        alt=""
        loading="lazy"
      />
    </section>
  );
}

const LUGARES = [
  { imagem: "cajueiro", nome: "Maior cajueiro do mundo", largo: true },
  { imagem: "ginga", nome: "Ginga com tapioca" },
  { imagem: "buggy", nome: "Passeio de buggy" },
  { imagem: "pipa", nome: "O charme de Pipa" },
  { imagem: "lagoa", nome: "Lagoas, como Arituba" },
  { imagem: "golfinhos", nome: "Baía dos Golfinhos", largo: true },
  { imagem: "camarao", nome: "Sabores do litoral" },
  { imagem: "cotovelo", nome: "Praia do Cotovelo" },
  { imagem: "morro", nome: "Morro do Careca", largo: true },
];

export function RioGrandeDoNorte() {
  return (
    <section className={`${styles.folha} ${styles.areia} ${styles.rn}`}>
      <Coroa motivo="dalia" lado="esquerda" />
      <h2 className={styles.titulo}>
        Um pedacinho do <span>Rio Grande do Norte</span>
      </h2>
      <p className={styles.chamada}>
        Selecionamos alguns lugares e sabores que representam a essência da nossa terra. Esperamos que você leve um
        pedacinho do Rio Grande do Norte com você.
      </p>
      <ul className={styles.lugares}>
        {LUGARES.map(({ imagem, nome, largo }) => (
          <li key={imagem} data-lugar={imagem} data-largo={largo}>
            <img src={`/convite/il-${imagem}.webp`} alt="" loading="lazy" />
            <p>{nome}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
