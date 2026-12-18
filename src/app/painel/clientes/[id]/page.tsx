import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, ClipboardSignature, FilePlus, MessageCircle, Pencil, Trash2 } from "lucide-react";
import { contexto } from "@/lib/app";
import {
  COR_STATUS,
  formatarData,
  formatarDataHora,
  formatarMoeda,
  formatarTelefone,
  linkWhatsApp,
  ROTULO_ORCAMENTO,
  ROTULO_STATUS,
} from "@/lib/format";
import { Cabecalho, Carregando, Indicador, Pagina, Painel, Status , RotuloAbrir } from "@/components/ui/pagina";
import { BotaoConfirmar } from "@/components/ui/formulario";
import { FormCliente } from "../form-cliente";
import { apagarCliente } from "../actions";

export const metadata = { title: "Cliente | inkgestao" };

type Props = PageProps<"/painel/clientes/[id]">;

export default function ClientePage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { supabase } = await contexto();
  const { id } = await params;
  const sp = await searchParams;

  const [{ data: cliente, error: falha }, { data: sessoes }, { data: orcamentos }, { data: anamneses }] = await Promise.all([
    supabase.from("clientes").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("agendamentos_detalhados")
      .select("id, inicio, status, servico_nome, profissional_nome, valor_total, total_pago, saldo_devedor")
      .eq("cliente_id", id)
      .order("inicio", { ascending: false }),
    supabase
      .from("orcamentos")
      .select("id, ideia, status, valor_total, created_at")
      .eq("cliente_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("anamneses").select("id, assinado_em").eq("cliente_id", id).order("assinado_em", { ascending: false }),
  ]);
  if (falha) throw new Error(falha.message);
  if (!cliente) notFound();

  const lista = sessoes ?? [];
  const concluidas = lista.filter((s) => s.status === "concluido");
  const totalPago = lista.reduce((t, s) => t + Number(s.total_pago ?? 0), 0);
  const emAberto = concluidas.reduce((t, s) => t + Number(s.saldo_devedor ?? 0), 0);
  const faltas = lista.filter((s) => s.status === "faltou").length;
  const zap = linkWhatsApp(cliente.telefone, `Oi, ${cliente.nome.split(" ")[0]}! Tudo bem?`);

  return (
    <Pagina>
      <Cabecalho
        titulo={cliente.nome}
        voltar={{ href: "/painel/clientes", rotulo: "Clientes" }}
        descricao={
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {cliente.telefone && <span>{formatarTelefone(cliente.telefone)}</span>}
            {cliente.instagram && (
              <a href={`https://instagram.com/${cliente.instagram}`} target="_blank" rel="noreferrer" className="hover:text-texto">
                @{cliente.instagram}
              </a>
            )}
            {cliente.email && <span>{cliente.email}</span>}
            {cliente.data_nascimento && <span>Nasc. {formatarData(cliente.data_nascimento)}</span>}
          </span>
        }
        acoes={
          <>
            {zap && (
              <a href={zap} target="_blank" rel="noreferrer" className="btn-secondary">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            )}
            <Link href={`/painel/agenda/nova?cliente=${id}`} className="btn-primary">
              <CalendarPlus className="size-4" /> Agendar sessão
            </Link>
          </>
        }
      />

      {sp.erro === "vinculado" && (
        <p role="alert" className="mb-5 rounded-md border border-erro/30 bg-erro/10 px-4 py-3 text-sm text-red-300">
          Este cliente tem sessões registradas e não pode ser apagado. O histórico precisa ser mantido.
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        <Indicador rotulo="Sessões concluídas" valor={String(concluidas.length)} />
        <Indicador rotulo="Total pago" valor={formatarMoeda(totalPago)} />
        <Indicador rotulo="Em aberto" valor={formatarMoeda(emAberto)} destaque={emAberto > 0} />
        <Indicador rotulo="Faltas" valor={String(faltas)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Painel titulo="Sessões" semPadding>
            {lista.length ? (
              <ul className="divide-y divide-borda">
                {lista.map((s) => (
                  <li key={s.id}>
                    <Link href={`/painel/agenda/${s.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-superficie-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{formatarDataHora(s.inicio)}</p>
                        <p className="truncate text-sm text-fraco">
                          {[s.servico_nome, s.profissional_nome].filter(Boolean).join(", ") || "Sessão"}
                        </p>
                      </div>
                      <div className="text-right">
                        {s.status && <Status cor={COR_STATUS[s.status]}>{ROTULO_STATUS[s.status]}</Status>}
                        <p className="text-sm text-fraco tabular-nums">{formatarMoeda(s.valor_total)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-fraco">Nenhuma sessão ainda.</p>
            )}
          </Painel>

          <Painel
            titulo="Orçamentos"
            semPadding
            acao={
              <Link href={`/painel/orcamentos/novo?cliente=${id}`} className="btn-ghost">
                <FilePlus className="size-4" /> Novo
              </Link>
            }
          >
            {orcamentos?.length ? (
              <ul className="divide-y divide-borda">
                {orcamentos.map((o) => (
                  <li key={o.id}>
                    <Link href={`/painel/orcamentos/${o.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-superficie-2">
                      <p className="min-w-0 flex-1 truncate text-sm">{o.ideia}</p>
                      <span className="text-sm text-fraco">{ROTULO_ORCAMENTO[o.status]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-fraco">Nenhum orçamento.</p>
            )}
          </Painel>
        </div>

        <div className="space-y-4">
          <Painel
            titulo="Anamnese e termos"
            semPadding
            acao={
              <Link href={`/painel/anamnese/nova?cliente=${id}`} className="btn-ghost">
                <ClipboardSignature className="size-4" /> Nova ficha
              </Link>
            }
          >
            {anamneses?.length ? (
              <ul className="divide-y divide-borda">
                {anamneses.map((a) => (
                  <li key={a.id}>
                    <Link href={`/painel/anamnese/${a.id}`} className="block px-5 py-3 text-sm hover:bg-superficie-2">
                      Assinada em {formatarDataHora(a.assinado_em)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-fraco">Sem ficha assinada. Preencha antes da primeira sessão.</p>
            )}
          </Painel>

          {cliente.observacoes && (
            <Painel titulo="Observações">
              <p className="text-sm leading-relaxed whitespace-pre-line text-suave">{cliente.observacoes}</p>
            </Painel>
          )}

          <details className="group/abre rounded-card border border-borda bg-superficie">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 [&::-webkit-details-marker]:hidden">
              <Pencil className="size-5 text-tinta-clara" />
              <span className="flex-1 text-[1.0625rem] font-semibold">Corrigir dados do cliente</span>
              <RotuloAbrir abrir="Abrir" />
            </summary>
            <div className="border-t border-borda p-5">
              <FormCliente cliente={cliente} />
              <div className="mt-6 border-t border-borda pt-4">
                <BotaoConfirmar
                  acao={apagarCliente.bind(null, id)}
                  pergunta={`Apagar ${cliente.nome}? Orçamentos e fichas dele também serão apagados.`}
                >
                  <Trash2 className="size-4" /> Apagar cliente
                </BotaoConfirmar>
              </div>
            </div>
          </details>
        </div>
      </div>
    </Pagina>
  );
}
