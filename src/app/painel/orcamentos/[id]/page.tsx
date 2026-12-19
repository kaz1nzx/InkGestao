import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, FileText, MessageCircle, Trash2 } from "lucide-react";
import { contexto } from "@/lib/app";
import { COR_STATUS, formatarData, formatarDataHora, formatarMoeda, linkWhatsApp, ROTULO_ORCAMENTO, ROTULO_STATUS } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Painel, Status } from "@/components/ui/pagina";
import { BotaoConfirmar } from "@/components/ui/formulario";
import type { Enums } from "@/lib/database.types";
import { opcoesDoEstudio } from "../../agenda/dados";
import { FormOrcamento } from "../form-orcamento";
import { apagarOrcamento, mudarEtapa } from "../actions";

export const metadata = { title: "Orçamento | inkgestao" };

type Props = PageProps<"/painel/orcamentos/[id]">;

const ETAPAS: Enums<"status_orcamento">[] = ["novo", "analise", "enviado", "aprovado", "agendado", "concluido", "perdido"];

export default function OrcamentoPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo params={props.params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: Props["params"] }) {
  const { supabase } = await contexto();
  const { id } = await params;
  const [{ data: o, error: falha }, { data: sessoes }, opcoes] = await Promise.all([
    supabase.from("orcamentos").select("*, clientes(nome, telefone), profissionais(nome)").eq("id", id).maybeSingle(),
    supabase
      .from("agendamentos_detalhados")
      .select("id, inicio, status, total_pago")
      .eq("orcamento_id", id)
      .order("inicio"),
    opcoesDoEstudio(supabase),
  ]);
  if (falha) throw new Error(falha.message);
  if (!o) notFound();

  // Tatuador desativado não vem na lista; sem isso, salvar o orçamento apagaria quem vai tatuar.
  const profissionais =
    o.profissional_id && !opcoes.profissionais.some((p) => p.id === o.profissional_id)
      ? [...opcoes.profissionais, { id: o.profissional_id, nome: `${o.profissionais?.nome ?? "Tatuador"} (inativo)` }]
      : opcoes.profissionais;
  const pago = (sessoes ?? []).reduce((t, s) => t + Number(s.total_pago ?? 0), 0);
  const feitas = (sessoes ?? []).filter((s) => s.status === "concluido").length;
  const nome = o.clientes?.nome?.split(" ")[0] ?? "";
  const textoOrcamento =
    `Oi, ${nome}! Segue o orçamento da sua tattoo:\n\n` +
    `${o.ideia}\n` +
    [o.estilo && `Estilo: ${o.estilo}`, o.local_corpo && `Local: ${o.local_corpo}`, o.tamanho && `Tamanho: ${o.tamanho}`]
      .filter(Boolean)
      .join("\n") +
    `\n\nValor: ${formatarMoeda(o.valor_total)}${o.sessoes_estimadas > 1 ? ` (${o.sessoes_estimadas} sessões)` : ""}` +
    (Number(o.valor_sinal) > 0 ? `\nSinal para reservar a data: ${formatarMoeda(o.valor_sinal)}` : "") +
    (o.validade ? `\nVálido até ${formatarData(o.validade)}.` : "") +
    `\n\nSe estiver tudo certo, me avisa que a gente marca!`;
  const zap = linkWhatsApp(o.clientes?.telefone ?? null, textoOrcamento);

  return (
    <Pagina>
      <Cabecalho
        sobre={ROTULO_ORCAMENTO[o.status]}
        titulo={o.clientes?.nome ?? "Orçamento"}
        voltar={{ href: "/painel/orcamentos", rotulo: "Orçamentos" }}
        descricao={o.ideia}
        acoes={
          <>
            {zap && (
              <a href={zap} target="_blank" rel="noreferrer" className="btn-secondary">
                <MessageCircle className="size-4" /> Enviar no WhatsApp
              </a>
            )}
            <Link href={`/painel/orcamentos/${o.id}/imprimir`} className="btn-secondary">
              <FileText className="size-4" /> Gerar PDF
            </Link>
            {["aprovado", "agendado"].includes(o.status) && (
              <Link href={`/painel/agenda/nova?orcamento=${o.id}`} className="btn-primary">
                <CalendarPlus className="size-4" /> Agendar sessão
              </Link>
            )}
          </>
        }
      />

      <nav aria-label="Etapa do orçamento" className="mb-6 flex flex-wrap gap-1.5">
        {ETAPAS.map((e) => (
          <form key={e} action={mudarEtapa.bind(null, id, e)}>
            <button
              aria-pressed={o.status === e}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
 o.status === e
 ? e ==="perdido"
                    ? "border-erro bg-erro/15 text-texto"
                    : "border-tinta bg-tinta/15 text-texto"
                  : "border-borda text-suave hover:text-texto"
              }`}
            >
              {ROTULO_ORCAMENTO[e]}
            </button>
          </form>
        ))}
      </nav>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Painel titulo="Projeto">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              {[
                ["Valor total", formatarMoeda(o.valor_total)],
                ["Sinal", formatarMoeda(o.valor_sinal)],
                ["Já recebido", formatarMoeda(pago)],
                ["Saldo do projeto", formatarMoeda(Math.max(Number(o.valor_total) - pago, 0))],
                ["Sessões", `${feitas} de ${o.sessoes_estimadas}`],
                ["Válido até", formatarData(o.validade)],
                ["Estilo", o.estilo ?? "—"],
                ["Cor", o.colorida ? "Colorida" : "Preto e cinza"],
              ].map(([r, v]) => (
                <div key={r}>
                  <dt className="text-sm text-fraco">{r}</dt>
                  <dd className="mt-0.5 font-medium tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </Painel>

          <Painel titulo="Sessões deste projeto" semPadding>
            {sessoes?.length ? (
              <ul className="divide-y divide-borda">
                {sessoes.map((s) => (
                  <li key={s.id}>
                    <Link href={`/painel/agenda/${s.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-superficie-2">
                      <span>{formatarDataHora(s.inicio)}</span>
                      {s.status && <Status cor={COR_STATUS[s.status]}>{ROTULO_STATUS[s.status]}</Status>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-fraco">Quando o cliente aprovar, agende a primeira sessão daqui.</p>
            )}
          </Painel>
        </div>

        <Painel titulo="Editar orçamento">
          <FormOrcamento orcamento={o} clientes={opcoes.clientes} profissionais={profissionais} />
          <div className="mt-5 border-t border-borda pt-4">
            <BotaoConfirmar acao={apagarOrcamento.bind(null, id)} pergunta="Apagar este orçamento? Prefira marcar como Perdido para manter o histórico.">
              <Trash2 className="size-4" /> Apagar orçamento
            </BotaoConfirmar>
          </div>
        </Painel>
      </div>
    </Pagina>
  );
}
