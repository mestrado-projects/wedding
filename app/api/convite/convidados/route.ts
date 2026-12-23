import { NextResponse } from "next/server";
import { getInviteById, searchInvite } from "@/services/invite-service";

/**
 * Busca de convidados no servidor, para que a lista nao va no JavaScript da pagina.
 * POST evita que nomes e telefones fiquem em URLs e logs.
 */
export async function POST(request: Request) {
  const corpo = (await request.json().catch(() => null)) as { busca?: unknown; id?: unknown } | null;

  if (typeof corpo?.id === "string") {
    const convite = await getInviteById(corpo.id);
    return NextResponse.json(convite ? { type: "single", invite: convite } : null);
  }

  const busca = typeof corpo?.busca === "string" ? corpo.busca.trim() : "";
  if (busca.length < 2 || busca.length > 80) {
    return NextResponse.json(null);
  }

  return NextResponse.json(await searchInvite(busca));
}
