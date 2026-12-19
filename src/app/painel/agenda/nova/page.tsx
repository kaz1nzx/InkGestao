import { Suspense } from "react";
import Link from "next/link";
import { contexto, hojeSP } from "@/lib/app";
import { Cabecalho, Carregando, Pagina } from "@/components/ui/pagina";
import { FormSessao, type ValoresSessao } from "../form-sessao";
import { opcoesDoEstudio } from "../dados";

export const metadata = { title: "Marcar sessão | inkgestao" };

type Props = PageProps<"/painel/agenda/nova">;

export default function NovaSessaoPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const opcoes = await opcoesDoEstudio(supabase);

  const valores: ValoresSessao = {
    cliente_id: s("cliente"),
    servico_id: s("servico"),
    profissional_id: s("tatuador"),
    data: s("data") ?? hojeSP(),
    hora: s("hora") ?? "10:00",
  };

  // Vindo de um orçamento aprovado: já traz cliente, tatuador, valor por sessão e sinal.
  const orcamentoId = s("orcamento");
  if (orcamentoId) {
    const { data: o } = await supabase.from("orcamentos").select("*").eq("id", orcamentoId).maybeSingle();
    if (o) {
      valores.orcamento_id = o.id;
      valores.cliente_id = o.cliente_id;
      valores.profissional_id = o.profissional_id;
      const porSessao = Math.round((Number(o.valor_total) / o.sessoes_estimadas) * 100) / 100;
      // O sinal é do projeto: só entra na primeira sessão, e nunca maior que o valor dela (o banco recusaria).
      const { count: jaMarcadas } = await supabase
        .from("agendamentos")
        .select("id", { count: "exact", head: true })
        .eq("orcamento_id", o.id)
        .neq("status", "cancelado");
      valores.valor_total = porSessao;
      valores.valor_sinal = jaMarcadas ? 0 : Math.min(Number(o.valor_sinal), porSessao);
      valores.observacoes = [o.ideia, o.local_corpo, o.tamanho].filter(Boolean).join(", ");
    }
  }

  return (
    <Pagina estreita>
      <Cabecalho
        titulo="Marcar sessão"
        descricao="Escolha o cliente, o dia e o horário. Valor e sinal são opcionais e podem ser preenchidos depois."
        voltar={sp.de === "inicio" ? { href: "/painel", rotulo: "Início" } : { href: "/painel/agenda", rotulo: "Agenda" }}
      />
      <div className="card p-6">
        {opcoes.clientes.length === 0 ? (
          <p className="text-suave">
            Cadastre um cliente antes de marcar a primeira sessão.{" "}
            <Link href="/painel/clientes/novo?voltar=/painel/agenda/nova" className="text-tinta-clara hover:underline">
              Cadastrar cliente
            </Link>
          </p>
        ) : (
          <FormSessao id={null} {...opcoes} valores={valores} />
        )}
      </div>
    </Pagina>
  );
}
