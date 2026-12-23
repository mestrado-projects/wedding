import { Bellefair, Pinyon_Script } from "next/font/google";

// Equivalentes livres das fontes do impresso (The Seasons e WT Hilton)
const texto = Bellefair({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--fonte-texto" });
const manuscrita = Pinyon_Script({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--fonte-manuscrita" });

export default function ConviteLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${texto.variable} ${manuscrita.variable}`}>{children}</div>;
}
