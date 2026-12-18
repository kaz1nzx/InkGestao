import { Suspense } from "react";
import Link from "next/link";
import { contexto } from "@/lib/app";
import { Cabecalho, Carregando, Pagina } from "@/components/ui/pagina";
import { opcoesDoEstudio } from "../../agenda/dados";
import { FormOrcamento } from "../form-orcamento";

export const metadata = { title: "Fazer orçamento | inkgestao" };

type Props = PageProps<"/painel/orcamentos/novo">;

export default function NovoOrcamentoPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const { clientes, profissionais } = await opcoesDoEstudio(supabase);
  return (
    <Pagina estreita>
      <Cabecalho
        titulo="Fazer orçamento"
        descricao="Anote a ideia do cliente e o valor combinado. Quando ele fechar, você transforma em sessão na agenda."
        voltar={sp.de === "inicio" ? { href: "/painel", rotulo: "Início" } : { href: "/painel/orcamentos", rotulo: "Orçamentos" }}
      />
      <div className="card p-6">
        {clientes.length === 0 ? (
          <p className="text-suave">
            Cadastre o cliente antes de registrar o orçamento.{" "}
            <Link href="/painel/clientes/novo?voltar=/painel/orcamentos/novo" className="text-tinta-clara hover:underline">
              Cadastrar cliente
            </Link>
          </p>
        ) : (
          <>
            <FormOrcamento
              clientes={clientes}
              profissionais={profissionais}
              clienteId={typeof sp.cliente === "string" ? sp.cliente : undefined}
            />
            <Link
              href="/painel/clientes/novo?voltar=/painel/orcamentos/novo"
              className="mt-4 inline-block text-sm text-tinta-clara hover:underline"
            >
              Cliente ainda não cadastrado? Cadastrar agora
            </Link>
          </>
        )}
      </div>
    </Pagina>
  );
}
