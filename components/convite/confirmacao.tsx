"use client";

import { useState } from "react";
import { HotelInfoDialog } from "@/components/rsvp/hotel-info-dialog";
import { submitAttendanceIntent } from "@/services/attendance-service";
import { applyAttendanceRules, getInitialAttendanceOptions, hasAnyAttendanceOption } from "@/utils/attendance-rules";
import type { AttendanceOptions, InviteResponse, InviteSearchResult } from "@/types/invite";
import styles from "./convite.module.css";

const PRAZO = new Date("2027-03-07T23:59:59-03:00");

// Convites sem hospedagem: so a cerimonia e a festa
const SOMENTE_CERIMONIA = ["inv-0219"];

// As respostas vao para a aba "Convite" da planilha (docs/convite/apps-script.gs).
// Com NEXT_PUBLIC_CONVITE_ENVIO=0 o formulario funciona, mas nao grava nada: usar no ambiente local.
const ENVIO_LIGADO = process.env.NEXT_PUBLIC_CONVITE_ENVIO !== "0";

const PRESENCA: Array<{ chave: keyof AttendanceOptions; rotulo: string; detalhe: string }> = [
  { chave: "ceremony", rotulo: "Cerimônia e festa", detalhe: "Sábado, 29 de maio" },
  { chave: "hotelSaturday", rotulo: "Dormir de sábado para domingo", detalhe: "Hotel Colmeia Chalés" },
  { chave: "hotelSunday", rotulo: "Dormir de domingo para segunda", detalhe: "Checkout até 12h" },
];

type Etapa = "busca" | "escolha" | "resposta" | "enviado";

async function buscar(corpo: { busca: string } | { id: string }): Promise<InviteSearchResult | null> {
  const resposta = await fetch("/api/convite/convidados", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  if (!resposta.ok) throw new Error("Falha na busca");
  return resposta.json();
}

export function Confirmacao() {
  const [etapa, setEtapa] = useState<Etapa>("busca");
  const [nome, setNome] = useState("");
  const [opcoes, setOpcoes] = useState<InviteSearchResult["matches"]>([]);
  const [convite, setConvite] = useState<InviteResponse | null>(null);
  const [pessoas, setPessoas] = useState<string[]>([]);
  const [presenca, setPresenca] = useState(getInitialAttendanceOptions);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [hotelAberto, setHotelAberto] = useState(false);

  const procurar = async (corpo: { busca: string } | { id: string }) => {
    setOcupado(true);
    setErro(null);
    try {
      const resultado = await buscar(corpo);
      if (resultado?.type === "single" && resultado.invite) {
        setConvite(resultado.invite);
        setPessoas(resultado.invite.guests.length === 1 ? [resultado.invite.guests[0].id] : []);
        setPresenca(getInitialAttendanceOptions());
        setEtapa("resposta");
      } else if (resultado?.matches?.length) {
        setOpcoes(resultado.matches);
        setEtapa("escolha");
      } else {
        setErro("Não achamos esse nome. Tente só o primeiro nome, o apelido ou o seu telefone.");
      }
    } catch {
      setErro("A busca não funcionou. Confira sua conexão e tente de novo.");
    } finally {
      setOcupado(false);
    }
  };

  const enviar = async () => {
    if (!convite) return;
    if (!pessoas.length) return setErro("Marque pelo menos uma pessoa.");
    if (!hasAnyAttendanceOption(presenca)) return setErro("Marque do que vocês vão participar.");

    setOcupado(true);
    setErro(null);
    try {
      if (ENVIO_LIGADO) {
        await submitAttendanceIntent({
          inviteId: convite.inviteId,
          inviteName: convite.inviteName,
          group: convite.group,
          selectedGuestIds: pessoas,
          selectedGuestNames: convite.guests.filter((g) => pessoas.includes(g.id)).map((g) => g.name),
          attendanceIntent: presenca,
          source: "convite-web",
        });
      }
      setEtapa("enviado");
    } catch {
      setErro("Sua resposta não foi enviada. Tente de novo em alguns instantes.");
    } finally {
      setOcupado(false);
    }
  };

  const marcar = (chave: keyof AttendanceOptions, valor: boolean) => {
    setErro(null);
    setPresenca((atual) => applyAttendanceRules(atual, chave, valor));
  };

  const encerrado = new Date() > PRAZO;
  const itens = convite && SOMENTE_CERIMONIA.includes(convite.inviteId) ? PRESENCA.slice(0, 1) : PRESENCA;

  return (
    <section id="confirmacao" className={styles.confirmacao}>
      <div className={styles.cartaoResposta}>
        <h2 className={styles.titulo}>
          A sua presença é o nosso <span>Presente!</span>
        </h2>
        <p className={styles.chamada}>
          Preparamos esse fim de semana para viver com vocês, de sábado a segunda, momentos de celebração, descanso e
          alegria.
        </p>

        {encerrado ? (
          <p className={styles.chamada}>
            O prazo para confirmar terminou em 7 de março de 2027. Para avisar sobre a sua presença, fale com a gente.
          </p>
        ) : (
          <div className={styles.formulario} aria-live="polite">
            {etapa === "busca" && (
              <form
                onSubmit={(evento) => {
                  evento.preventDefault();
                  if (nome.trim().length > 1) procurar({ busca: nome.trim() });
                }}
              >
                <p className={styles.prazo}>Pedimos, por gentileza, que confirme até 7 de março de 2027.</p>
                <label htmlFor="convidado">Seu nome ou telefone</label>
                <input
                  id="convidado"
                  value={nome}
                  onChange={(evento) => setNome(evento.target.value)}
                  autoComplete="name"
                  enterKeyHint="search"
                />
                <button type="submit" className={styles.botao} disabled={ocupado || nome.trim().length < 2}>
                  {ocupado ? "Procurando…" : "Encontrar meu convite"}
                </button>
              </form>
            )}

            {etapa === "escolha" && (
              <>
                <h3>Qual destes é o seu convite?</h3>
                <ul className={styles.escolhas}>
                  {opcoes?.map((opcao) => (
                    <li key={opcao.inviteId}>
                      <button type="button" disabled={ocupado} onClick={() => procurar({ id: opcao.inviteId })}>
                        {opcao.inviteName}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className={styles.secundario} onClick={() => setEtapa("busca")}>
                  Procurar outro nome
                </button>
              </>
            )}

            {etapa === "resposta" && convite && (
              <>
                <h3>{convite.inviteName}</h3>
                <fieldset>
                  <legend>Para quem é esta resposta?</legend>
                  {convite.guests.map((pessoa) => (
                    <label key={pessoa.id} className={styles.marcador}>
                      <input
                        type="checkbox"
                        checked={pessoas.includes(pessoa.id)}
                        onChange={(evento) => {
                          setErro(null);
                          setPessoas((atual) =>
                            evento.target.checked ? [...atual, pessoa.id] : atual.filter((id) => id !== pessoa.id)
                          );
                        }}
                      />
                      <span>{pessoa.name}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset>
                  <legend>Do que vão participar?</legend>
                  {itens.map(({ chave, rotulo, detalhe }) => (
                    <label key={chave} className={styles.marcador}>
                      <input
                        type="checkbox"
                        checked={presenca[chave]}
                        onChange={(evento) => marcar(chave, evento.target.checked)}
                      />
                      <span>
                        {rotulo}
                        <small>{detalhe}</small>
                      </span>
                    </label>
                  ))}
                  <label className={styles.marcador}>
                    <input
                      type="checkbox"
                      checked={presenca.declined}
                      onChange={(evento) => marcar("declined", evento.target.checked)}
                    />
                    <span>Não vamos conseguir ir</span>
                  </label>
                </fieldset>
                {itens.length > 1 && (
                  <button type="button" className={styles.secundario} onClick={() => setHotelAberto(true)}>
                    Ver fotos do hotel
                  </button>
                )}
                <button type="button" className={styles.botao} disabled={ocupado} onClick={enviar}>
                  {ocupado ? "Enviando…" : "Enviar resposta"}
                </button>
                <button
                  type="button"
                  className={styles.secundario}
                  onClick={() => {
                    setErro(null);
                    setEtapa("busca");
                  }}
                >
                  Não é o meu convite
                </button>
              </>
            )}

            {etapa === "enviado" && (
              <>
                <h3>{presenca.declined ? "Vamos sentir sua falta" : "Esperamos vocês!"}</h3>
                <p>
                  {presenca.declined
                    ? "Obrigado por nos avisar. Sua resposta ajuda muito no planejamento."
                    : "Sua resposta foi recebida. Nos vemos em 29 de maio de 2027."}
                </p>
                {!ENVIO_LIGADO && (
                  <p className={styles.aviso}>Modo de teste: esta resposta não foi gravada na planilha.</p>
                )}
                <button type="button" className={styles.secundario} onClick={() => setEtapa("busca")}>
                  Responder por outro convite
                </button>
              </>
            )}

            {erro && (
              <p role="alert" className={styles.erro}>
                {erro}
              </p>
            )}
          </div>
        )}
      </div>

      <HotelInfoDialog open={hotelAberto} onOpenChange={setHotelAberto} />
    </section>
  );
}
