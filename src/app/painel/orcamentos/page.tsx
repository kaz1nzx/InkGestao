import { Suspense } from "react";
import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { contexto, hojeSP } from "@/lib/app";
import { formatarData, formatarMoeda, ROTULO_ORCAMENTO } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Vazio } from "@/components/ui/pagina";
import type { Enums } from "@/lib/database.types";
import { Funil as FunilArrastavel } from "./funil";

export const metadata = { title: "Orçamentos | inkgestao" };

const FUNIL: Enums<"status_orcamento">[] = ["novo", "analise", "enviado", "aprovado", "agendado"];

export default function OrcamentosPage(props: PageProps<"/painel/orcamentos">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Quadro searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Quadro({ searchParams }: { searchParams: PageProps<"/painel/orcamentos">["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const arquivo = sp.ver === "fechados";

  const { data: orcamentos } = await supabase
    .from("orcamentos")
    .select("id, ideia, status, valor_total, sessoes_estimadas, validade, estilo, local_corpo, updated_at, clientes(nome), profissionais(nome, cor)")
    .in("status", arquivo ? ["concluido", "perdido"] : FUNIL)
    .order("updated_at", { ascending: false });

  const hoje = hojeSP();
  const lista = orcamentos ?? [];
  const emAberto = lista.filter((o) => o.status !== "agendado").reduce((t, o) => t + Number(o.valor_total), 0);

  return (
    <Pagina>
      <Cabecalho
        titulo="Orçamentos"
        descricao={arquivo ? "Concluídos e perdidos" : `${formatarMoeda(emAberto)} em orçamentos ainda não agendados`}
        acoes={
          <>
            <Link href={arquivo ? "/painel/orcamentos" : "/painel/orcamentos?ver=fechados"} className="btn-ghost h-11">
              {arquivo ? "Ver funil" : "Concluídos e perdidos"}
            </Link>
            <Link href="/painel/orcamentos/novo" className="btn-primary">
              <Plus className="size-5" /> Fazer orçamento
            </Link>
          </>
        }
      />

      {lista.length === 0 ? (
        <Vazio
          icone={FileText}
          titulo={arquivo ? "Nada arquivado" : "Nenhum orçamento em andamento"}
          texto="Registre cada pedido que chega pelo Instagram ou WhatsApp para não perder nenhum."
          acao={!arquivo && <Link href="/painel/orcamentos/novo" className="btn-primary">Registrar pedido</Link>}
        />
      ) : arquivo ? (
        <ul className="divide-y divide-borda overflow-hidden rounded-card border border-borda bg-superficie">
          {lista.map((o) => (
            <li key={o.id}>
              <Link href={`/painel/orcamentos/${o.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-superficie-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{o.clientes?.nome}</p>
                  <p className="truncate text-sm text-fraco">{o.ideia}</p>
                </div>
                <span className={`text-sm ${o.status ==="perdido" ? "text-erro" : "text-suave"}`}>{ROTULO_ORCAMENTO[o.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <FunilArrastavel
          cartoes={lista.map((o) => ({
            id: o.id,
            cliente: o.clientes?.nome ?? "",
            ideia: o.ideia,
            valor: Number(o.valor_total),
            status: o.status,
            profissional: o.profissionais,
            venceuEm: o.validade < hoje && ["novo", "analise", "enviado"].includes(o.status) ? formatarData(o.validade) : null,
          }))}
        />
      )}
    </Pagina>
  );
}
