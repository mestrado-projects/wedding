import type { InviteResponse, InviteSearchResult } from "@/types/invite";

/**
 * Busca de convidados pelo navegador. A lista fica so no servidor: importar aqui o
 * invite-service colocaria todos os nomes no JavaScript da pagina.
 */
async function consultar(corpo: { busca: string; id?: string }): Promise<InviteSearchResult | null> {
  const resposta = await fetch("/api/convite/convidados", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  if (!resposta.ok) throw new Error("Falha na busca");
  return resposta.json();
}

export function searchInvite(busca: string): Promise<InviteSearchResult | null> {
  return consultar({ busca });
}

/** Abre um dos convites achados por `busca`; o servidor confere se ele e mesmo um dos resultados. */
export async function getInviteById(id: string, busca: string): Promise<InviteResponse | null> {
  return (await consultar({ busca, id }))?.invite ?? null;
}
