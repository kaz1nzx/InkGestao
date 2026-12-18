import { Suspense } from "react";
import { contexto } from "@/lib/app";
import { Cabecalho, Carregando, Pagina } from "@/components/ui/pagina";
import { FormCliente } from "../form-cliente";

export const metadata = { title: "Cadastrar cliente | inkgestao" };

export default function NovoClientePage(props: PageProps<"/painel/clientes/novo">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/painel/clientes/novo">["searchParams"] }) {
  await contexto();
  const sp = await searchParams;
  // ?voltar=/painel/agenda/nova -> depois de cadastrar, volta já com o cliente escolhido
  const voltar = typeof sp.voltar === "string" && sp.voltar.startsWith("/painel/") ? sp.voltar : undefined;
  return (
    <Pagina estreita>
      <Cabecalho
        titulo="Cadastrar cliente"
        descricao="Só o nome é obrigatório. O resto pode ser preenchido depois."
        voltar={{ href: voltar ?? (sp.de === "inicio" ? "/painel" : "/painel/clientes"), rotulo: "Voltar" }}
      />
      <div className="card p-6">
        <FormCliente voltar={voltar} />
      </div>
    </Pagina>
  );
}
