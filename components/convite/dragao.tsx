import styles from "./convite.module.css";

/** Dragao de asas abertas; as asas batem por CSS enquanto `voando` for verdadeiro. */
export function Dragao({ voando = true }: { voando?: boolean }) {
  return (
    <span className={styles.dragao} data-voando={voando}>
      <img data-asa="longe" className={styles.asaLonge} src="/convite/dragao-a-asa-longe.webp" alt="" />
      <img src="/convite/dragao-a-corpo.webp" alt="" />
      <img data-asa="perto" className={styles.asaPerto} src="/convite/dragao-a-asa-perto.webp" alt="" />
    </span>
  );
}
