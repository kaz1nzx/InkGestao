import { Suspense } from "react";
import { notFound } from "next/navigation";
import { contexto } from "@/lib/app";
import { formatarData, formatarMoeda, formatarTelefone } from "@/lib/format";
import { Cabecalho, Carregando, Pagina } from "@/components/ui/pagina";
import { BotaoImprimir } from "../../../anamnese/[id]/imprimir";

export const metadata = { title: "Orçamento em PDF | inkgestao" };

type Props = PageProps<"/painel/orcamentos/[id]/imprimir">;

export default function OrcamentoPdfPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo params={props.params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: Props["params"] }) {
  const { supabase, userId } = await contexto();
  const { id } = await params;
  const [{ data: o, error: falha }, { data: perfil }] = await Promise.all([
    supabase.from("orcamentos").select("*, clientes(nome)").eq("id", id).maybeSingle(),
    supabase.from("perfis").select("nome_estudio, nome, telefone").eq("id", userId).single(),
  ]);
  if (falha) throw new Error(falha.message);
  if (!o) notFound();

  const total = Number(o.valor_total);
  const sinal = Number(o.valor_sinal);
  const linhas: [string, string][] = [
    ["Projeto", o.ideia],
    ...(o.estilo ? ([["Estilo", o.estilo]] as [string, string][]) : []),
    ...(o.local_corpo ? ([["Local do corpo", o.local_corpo]] as [string, string][]) : []),
    ...(o.tamanho ? ([["Tamanho", o.tamanho]] as [string, string][]) : []),
    ["Cor", o.colorida ? "Colorida" : "Preto e cinza"],
    ["Sessões previstas", String(o.sessoes_estimadas)],
  ];

  return (
    <Pagina estreita>
      <div className="print:hidden">
        <Cabecalho
          titulo="Orçamento em PDF"
          descricao="Confira o documento abaixo. Em “Imprimir ou salvar PDF”, escolha “Salvar como PDF” para mandar ao cliente."
          voltar={{ href: `/painel/orcamentos/${id}`, rotulo: "Orçamento" }}
          acoes={<BotaoImprimir />}
        />
      </div>

      {/* Documento em "papel": é o que vai para a impressão/PDF */}
      <article className="rounded-card bg-papel p-6 text-papel-tinta sm:p-10 print:rounded-none print:p-0">
        <header className="flex items-start justify-between gap-6 border-b border-papel-tinta/20 pb-5">
          <div>
            <p className="text-sm opacity-60">Orçamento de tatuagem</p>
            <h1 className="mt-1 text-2xl font-semibold">{o.clientes?.nome}</h1>
          </div>
          <p className="text-right text-sm">
            <strong>{perfil?.nome_estudio || perfil?.nome}</strong>
            {perfil?.telefone && (
              <>
                <br />
                {formatarTelefone(perfil.telefone)}
              </>
            )}
            <br />
            <span className="opacity-60">Emitido em {formatarData(o.created_at)}</span>
          </p>
        </header>

        <dl className="mt-5 divide-y divide-papel-tinta/10">
          {linhas.map(([r, v]) => (
            <div key={r} className="grid grid-cols-[9rem_1fr] gap-4 py-2.5">
              <dt className="opacity-60">{r}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 rounded-[4px] border border-papel-tinta/30 p-5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-lg">Valor total</span>
            <span className="text-3xl font-bold tabular-nums">{formatarMoeda(total)}</span>
          </div>
          {sinal > 0 && (
            <div className="mt-3 space-y-1 border-t border-papel-tinta/20 pt-3">
              <p className="flex justify-between gap-4">
                <span>Sinal para reservar a data</span>
                <span className="font-semibold tabular-nums">{formatarMoeda(sinal)}</span>
              </p>
              <p className="flex justify-between gap-4">
                <span>Restante, a pagar nas sessões</span>
                <span className="font-semibold tabular-nums">{formatarMoeda(Math.max(total - sinal, 0))}</span>
              </p>
            </div>
          )}
        </div>

        <p className="mt-4">Orçamento válido até {formatarData(o.validade)}.</p>

        <footer className="mt-16 flex flex-wrap gap-x-12 gap-y-10">
          {[o.clientes?.nome ?? "Cliente", perfil?.nome_estudio || perfil?.nome || "Estúdio"].map((n) => (
            <div key={n} className="w-64 max-w-full border-t border-papel-tinta/50 pt-1 text-sm">
              {n}
            </div>
          ))}
        </footer>
      </article>
    </Pagina>
  );
}
