import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Copy, MessageCircle, Pencil, Trash2, UserX, X } from "lucide-react";
import { contexto, hojeSP, isoParaLocal } from "@/lib/app";
import {
  COR_STATUS,
  FORMAS_PAGAMENTO,
  formatarData,
  formatarDiaLongo,
  formatarHora,
  formatarMoeda,
  linkWhatsApp,
  ROTULO_STATUS,
} from "@/lib/format";
import { mensagensDaSessao } from "@/lib/mensagens";
import { Cabecalho, Carregando, Pagina, Painel, Status , RotuloAbrir } from "@/components/ui/pagina";
import { Campo, CampoMoeda, Grade, Selecao } from "@/components/ui/campos";
import { BotaoConfirmar, Formulario } from "@/components/ui/formulario";
import type { Enums } from "@/lib/database.types";
import { FormSessao } from "../form-sessao";
import { opcoesDoEstudio } from "../dados";
import { apagarPagamento, apagarSessao, mudarStatus, registrarPagamento } from "../actions";

export const metadata = { title: "Sessão | inkgestao" };

type Props = PageProps<"/painel/agenda/[id]">;

export default function SessaoPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo params={props.params} />
    </Suspense>
  );
}

const ACOES_STATUS: { status: Enums<"status_agendamento">; rotulo: string; icone: typeof Check; de: Enums<"status_agendamento">[] }[] = [
  { status: "confirmado", rotulo: "Confirmar", icone: Check, de: ["agendado"] },
  { status: "concluido", rotulo: "Concluir sessão", icone: Check, de: ["agendado", "confirmado"] },
  { status: "faltou", rotulo: "Cliente faltou", icone: UserX, de: ["agendado", "confirmado"] },
  { status: "cancelado", rotulo: "Cancelar", icone: X, de: ["agendado", "confirmado"] },
  { status: "confirmado", rotulo: "Reabrir", icone: Pencil, de: ["concluido", "cancelado", "faltou"] },
];

async function Conteudo({ params }: { params: Props["params"] }) {
  const { supabase, userId } = await contexto();
  const { id } = await params;

  const [{ data: s, error: falha }, { data: pagamentos }, { data: perfil }, opcoes] = await Promise.all([
    supabase.from("agendamentos_detalhados").select("*").eq("id", id).maybeSingle(),
    supabase.from("pagamentos").select("*").eq("agendamento_id", id).order("pago_em"),
    supabase.from("perfis").select("nome_estudio, nome").eq("id", userId).single(),
    opcoesDoEstudio(supabase),
  ]);
  if (falha) throw new Error(falha.message);
  if (!s || !s.status) notFound();

  const status = s.status;
  const saldo = Number(s.saldo_devedor ?? 0);
  const sinalFalta = Math.max(Number(s.valor_sinal ?? 0) - Number(s.sinal_recebido ?? 0), 0);
  const mensagens = mensagensDaSessao({
    cliente: s.cliente_nome ?? "",
    estudio: perfil?.nome_estudio || "estúdio",
    inicio: s.inicio,
    sinal: sinalFalta,
    saldo: status === "concluido" ? saldo : 0,
  });
  // Tatuador ou serviço desativado não aparece nas listas; sem isso, salvar a sessão apagaria o vínculo.
  const profissionais =
    s.profissional_id && !opcoes.profissionais.some((p) => p.id === s.profissional_id)
      ? [...opcoes.profissionais, { id: s.profissional_id, nome: `${s.profissional_nome ?? "Tatuador"} (inativo)` }]
      : opcoes.profissionais;
  const servicos =
    s.servico_id && !opcoes.servicos.some((x) => x.id === s.servico_id)
      ? [...opcoes.servicos, { id: s.servico_id, nome: `${s.servico_nome ?? "Serviço"} (inativo)`, preco: Number(s.valor_total), duracao_minutos: Math.round((new Date(s.fim!).getTime() - new Date(s.inicio!).getTime()) / 60000) }]
      : opcoes.servicos;
  const duracao = Math.round((new Date(s.fim!).getTime() - new Date(s.inicio!).getTime()) / 60000);
  const [data, hora] = isoParaLocal(s.inicio!).split("T");

  return (
    <Pagina>
      <Cabecalho
        sobre={formatarDiaLongo(s.inicio!)}
        titulo={s.cliente_nome ?? "Sessão"}
        voltar={{ href: `/painel/agenda?dia=${data}`, rotulo: "Agenda" }}
        descricao={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="tabular-nums">
              {formatarHora(s.inicio)}–{formatarHora(s.fim)}
            </span>
            {s.servico_nome && <span>{s.servico_nome}</span>}
            {s.profissional_nome && (
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: s.profissional_cor ?? undefined }} />
                {s.profissional_nome}
              </span>
            )}
            <Status cor={COR_STATUS[status]}>{ROTULO_STATUS[status]}</Status>
          </span>
        }
        acoes={
          <Link href={`/painel/clientes/${s.cliente_id}`} className="btn-secondary">
            Ver cliente
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {ACOES_STATUS.filter((a) => a.de.includes(status)).map((a) => {
          const I = a.icone;
          const destrutivo = a.status === "cancelado" || a.status === "faltou";
          return destrutivo ? (
            <BotaoConfirmar
              key={a.rotulo}
              acao={mudarStatus.bind(null, id, a.status)}
              pergunta={a.status === "faltou" ? "Marcar que o cliente faltou? O sinal fica registrado como recebido." : "Cancelar esta sessão? O horário fica livre na agenda."}
              className="btn-secondary"
            >
              <I className="size-4" /> {a.rotulo}
            </BotaoConfirmar>
          ) : (
            <form key={a.rotulo} action={mudarStatus.bind(null, id, a.status)}>
              <button className={a.status === "concluido" ? "btn-primary" : "btn-secondary"}>
                <I className="size-4" /> {a.rotulo}
              </button>
            </form>
          );
        })}
        <Link
          href={`/painel/agenda/nova?cliente=${s.cliente_id}${s.servico_id ? `&servico=${s.servico_id}` : ""}${s.profissional_id ? `&tatuador=${s.profissional_id}` : ""}`}
          className="btn-ghost h-11"
        >
          <Copy className="size-4" /> Duplicar
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <Painel titulo="Valores">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {[
                ["Total", formatarMoeda(s.valor_total)],
                ["Sinal combinado", formatarMoeda(s.valor_sinal)],
                ["Já pago", formatarMoeda(s.total_pago)],
                ["Restante", formatarMoeda(saldo)],
              ].map(([r, v]) => (
                <div key={r}>
                  <dt className="text-sm text-fraco">{r}</dt>
                  <dd className="mt-1 text-lg font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            {sinalFalta > 0 && status === "agendado" && (
              <p className="mt-4 rounded-md bg-alerta/10 px-3.5 py-2.5 text-sm text-amber-300">
                Falta receber {formatarMoeda(sinalFalta)} de sinal para confirmar o horário.
              </p>
            )}
          </Painel>

          <Painel titulo="Pagamentos" semPadding>
            {pagamentos?.length ? (
              <ul className="divide-y divide-borda">
                {pagamentos.map((p) => (
                  <li key={p.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {p.tipo === "sinal" ? "Sinal" : "Pagamento da sessão"}, via{" "}
                        {FORMAS_PAGAMENTO[(p.forma ?? "outro") as keyof typeof FORMAS_PAGAMENTO] ?? p.forma}
                      </p>
                      <p className="text-fraco">{formatarData(p.pago_em)}</p>
                    </div>
                    <span className="font-medium tabular-nums">{formatarMoeda(p.valor)}</span>
                    <BotaoConfirmar acao={apagarPagamento.bind(null, id, p.id)} pergunta="Apagar este pagamento?" className="btn-ghost px-2 text-fraco">
                      <Trash2 className="size-4" />
                      <span className="sr-only">Apagar pagamento</span>
                    </BotaoConfirmar>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-fraco">Nenhum pagamento registrado.</p>
            )}
            <div className="border-t border-borda p-5">
              <Formulario acao={registrarPagamento.bind(null, id)} botao="Registrar pagamento" limpar>
                <Grade colunas={3}>
                  <CampoMoeda label="Valor" name="valor" required defaultValue={sinalFalta > 0 ? sinalFalta : saldo || null} />
                  <Selecao
                    label="Forma"
                    name="forma"
                    defaultValue="pix"
                    opcoes={Object.entries(FORMAS_PAGAMENTO).map(([valor, rotulo]) => ({ valor, rotulo }))}
                  />
                  <Selecao
                    label="Referente a"
                    name="tipo"
                    defaultValue={sinalFalta > 0 ? "sinal" : "sessao"}
                    opcoes={[
                      { valor: "sinal", rotulo: "Sinal" },
                      { valor: "sessao", rotulo: "Sessão" },
                    ]}
                  />
                </Grade>
                <Campo label="Data do pagamento" name="pago_em" type="date" defaultValue={hojeSP()} className="sm:max-w-56" />
              </Formulario>
            </div>
          </Painel>

          {s.observacoes && (
            <Painel titulo="Observações">
              <p className="text-sm leading-relaxed whitespace-pre-line text-suave">{s.observacoes}</p>
            </Painel>
          )}
        </div>

        <div className="space-y-4">
          <Painel titulo="Mensagens prontas" semPadding>
            {s.cliente_telefone ? (
              <ul className="divide-y divide-borda">
                {mensagens.map((m) => (
                  <li key={m.id}>
                    <a
                      href={linkWhatsApp(s.cliente_telefone, m.texto)!}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-superficie-2"
                    >
                      <MessageCircle className="size-4 text-sucesso" />
                      <span className="flex-1">{m.rotulo}</span>
                      <span className="text-fraco">abrir no WhatsApp</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-fraco">
                Cadastre o WhatsApp do cliente para enviar confirmação, lembrete e cuidados com um toque.
              </p>
            )}
          </Painel>

          <details className="group/abre rounded-card border border-borda bg-superficie">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 [&::-webkit-details-marker]:hidden">
              <Pencil className="size-5 text-tinta-clara" />
              <span className="flex-1 text-[1.0625rem] font-semibold">Mudar dia, horário ou valores</span>
              <RotuloAbrir abrir="Abrir" />
            </summary>
            <div className="border-t border-borda p-5">
              <FormSessao
                id={id}
                clientes={opcoes.clientes}
                servicos={servicos}
                profissionais={profissionais}
                valores={{
                  orcamento_id: s.orcamento_id,
                  cliente_id: s.cliente_id,
                  servico_id: s.servico_id,
                  profissional_id: s.profissional_id,
                  data,
                  hora,
                  duracao,
                  valor_total: Number(s.valor_total),
                  valor_sinal: Number(s.valor_sinal),
                  observacoes: s.observacoes,
                }}
              />
              <div className="mt-5 border-t border-borda pt-4">
                <BotaoConfirmar acao={apagarSessao.bind(null, id)} pergunta="Apagar esta sessão e os pagamentos dela? Para manter o histórico, prefira Cancelar.">
                  <Trash2 className="size-4" /> Apagar sessão
                </BotaoConfirmar>
              </div>
            </div>
          </details>
        </div>
      </div>
    </Pagina>
  );
}
