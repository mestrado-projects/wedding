import { NextResponse } from "next/server";
import { getInviteById, searchInvite } from "@/services/invite-service";

/**
 * Busca de convidados no servidor, para que a lista nao va no JavaScript da pagina.
 * POST evita que nomes e telefones fiquem em URLs e logs.
 */
export async function POST(request: Request) {
  const corpo = (await request.json().catch(() => null)) as { busca?: unknown; id?: unknown } | null;

  const busca = typeof corpo?.busca === "string" ? corpo.busca.trim() : "";
  if (busca.length < 2 || busca.length > 80) {
    return NextResponse.json(null);
  }

  const resultado = await searchInvite(busca);
  if (typeof corpo?.id !== "string") {
    return NextResponse.json(resultado);
  }

  // So abre um convite pelo id se a busca tambem levar a ele: os ids sao sequenciais e faceis de adivinhar
  const achado = resultado?.matches?.some((convite) => convite.inviteId === corpo.id);
  const convite = achado ? await getInviteById(corpo.id) : null;
  return NextResponse.json(convite ? { type: "single", invite: convite } : null);
}
