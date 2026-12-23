"use client";

import { useState } from "react";
import { HotelInfoDialog } from "@/components/rsvp/hotel-info-dialog";
import { Coroa } from "./guias";
import styles from "./convite.module.css";

// Preencher so com numeros, com 55 e DDD (ex.: "5584999999999"). Vazio, o link nao aparece.
const WHATSAPP_HOTEL = "";

const FOTOS = [
  { imagem: "por-do-sol", alt: "Piscina e chalés do hotel ao pôr do sol", larga: true },
  { imagem: "piscina", alt: "Piscina de frente para o mar, com dois coqueiros" },
  { imagem: "gramado", alt: "Gramado com mesas e espreguiçadeiras, piscina e mar ao fundo" },
  { imagem: "lago", alt: "Lago com carpas no jardim do hotel" },
  { imagem: "jardim", alt: "Jardim com coqueiros, balanço e vista para o mar" },
  { imagem: "ilha", alt: "Ilha com árvore no meio da piscina, com o mar ao fundo", larga: true },
];

export function Hotel() {
  const [fotosAbertas, setFotosAbertas] = useState(false);

  return (
    <section className={styles.folha}>
      <Coroa motivo="caju" lado="direita" />
      <h2 className={styles.titulo}>
        Hotel <span>Colmeia Chalés</span>
      </h2>
      <ul className={styles.fotos}>
        {FOTOS.map(({ imagem, alt, larga }) => (
          <li key={imagem} data-larga={larga}>
            <img src={`/convite/hotel-${imagem}.webp`} alt={alt} loading="lazy" />
          </li>
        ))}
      </ul>
      <button type="button" className={styles.secundario} onClick={() => setFotosAbertas(true)}>
        Ver os quartos e mais fotos
      </button>
      <div className={styles.orcamento}>
        <h3>Quer ficar mais tempo ou chegar antes para poder se arrumar tranquilo?</h3>
        <p>Faça um orçamento direto com o hotel.</p>
        {WHATSAPP_HOTEL && (
          <a href={`https://wa.me/${WHATSAPP_HOTEL}`} target="_blank" rel="noreferrer">
            Falar com o hotel no WhatsApp
          </a>
        )}
      </div>
      <HotelInfoDialog open={fotosAbertas} onOpenChange={setFotosAbertas} />
    </section>
  );
}
