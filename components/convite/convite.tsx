"use client";

import { useCallback, useState } from "react";
import { AberturaEnvelope } from "./abertura-envelope";
import { Programacao } from "./programacao";
import { GuiaDaMala, DressCode, RioGrandeDoNorte } from "./guias";
import { Hotel } from "./hotel";
import { Confirmacao } from "./confirmacao";
import styles from "./convite.module.css";

export function Convite() {
  const [aberto, setAberto] = useState(false);
  // Trocar a chave remonta a cena com o envelope fechado
  const [vez, setVez] = useState(0);

  const aoAbrir = useCallback(() => setAberto(true), []);

  const reabrir = () => {
    window.scrollTo(0, 0);
    setAberto(false);
    setVez((atual) => atual + 1);
  };

  return (
    <main className={styles.pagina}>
      <div className={styles.mesa} aria-hidden="true">
        <div className={styles.sombraCoqueiro} />
      </div>
      <AberturaEnvelope key={vez} aoAbrir={aoAbrir} />
      {aberto && (
        <>
          <div className={styles.corpo}>
            <Programacao />
            <GuiaDaMala />
            <DressCode />
            <RioGrandeDoNorte />
            <Hotel />
            <Confirmacao />
          </div>
          <footer className={styles.rodape}>
            <button type="button" onClick={reabrir}>
              Abrir o envelope de novo
            </button>
          </footer>
        </>
      )}
    </main>
  );
}
