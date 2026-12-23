import type { Metadata } from "next";
import { Convite } from "@/components/convite/convite";

export const metadata: Metadata = {
  title: "Yara e Gustavo: convite de casamento",
  description: "Yara e Gustavo têm a alegria de convidar para a celebração do seu casamento, em 29 de maio de 2027.",
  // Prototipo: remover quando o convite for publicado
  robots: { index: false, follow: false },
};

export default function ConvitePage() {
  return <Convite />;
}
