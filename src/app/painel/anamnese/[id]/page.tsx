import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { contexto } from "@/lib/app";
import { alertas, PERGUNTAS, TERMO, TERMO_IMAGEM, type Respostas } from "@/lib/anamnese";
import { formatarDataHora } from "@/lib/format";
import { Cabecalho, Carregando, Pagina } from "@/components/ui/pagina";
import { BotaoImprimir } from "./imprimir";

export const metadata = { title: "Ficha assinada | inkgestao" };

type Props = PageProps<"/painel/anamnese/[id]">;

export default function FichaPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo params={props.params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: Props["params"] }) {
  const { supabase, userId } = await contexto();
  const { id } = await params;
  const [{ data: f, error: falha }, { data: perfil }] = await Promise.all([
    supabase.from("anamneses").select("*, clientes(nome, data_nascimento)").eq("id", id).maybeSingle(),
    supabase.from("perfis").select("nome_estudio, nome").eq("id", userId).single(),
  ]);
  if (falha) throw new Error(falha.message);
  if (!f) notFound();
  const respostas = f.respostas as Respostas;
  const riscos = alertas(respostas);

  return (
    <Pagina estreita>
      <div className="print:hidden">
        <Cabecalho
          titulo="Ficha assinada"
          descricao="Respostas e assinatura do cliente. Use o botão de imprimir para ter uma cópia em papel."
          voltar={{ href: `/painel/clientes/${f.cliente_id}`, rotulo: f.clientes?.nome ?? "Cliente" }}
          acoes={<BotaoImprimir />}
        />
        {riscos.length > 0 && (
          <div className="mb-5 rounded-card border border-alerta/40 bg-alerta/10 p-4">
            <p className="flex items-center gap-2 font-medium text-amber-300">
              <TriangleAlert className="size-4" /> Atenção antes da sessão
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-amber-200/90">
              {riscos.map((r) => (
                <li key={r.id}>
                  {r.texto} <strong>{respostas[r.id].resposta === "sim" ? "Sim" : "Não"}</strong>
                  {respostas[r.id].detalhe && ` (${respostas[r.id].detalhe})`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Documento em "papel": é o que vai para a impressão/PDF */}
      <article className="rounded-card bg-papel p-6 text-papel-tinta sm:p-10 print:rounded-none print:p-0">
        <header className="flex items-start justify-between gap-6 border-b border-papel-tinta/20 pb-5">
          <div>
            <p className="text-xs opacity-60">Ficha de anamnese e termo</p>
            <h1 className="mt-1 text-2xl font-semibold">{f.clientes?.nome}</h1>
          </div>
          <p className="text-right text-sm">
            {perfil?.nome_estudio || perfil?.nome}
            <br />
            <span className="opacity-60">{formatarDataHora(f.assinado_em)}</span>
          </p>
        </header>

        <table className="mt-5 w-full text-sm">
          <tbody>
            {PERGUNTAS.map((p) => {
              const r = respostas[p.id];
              const alerta = r?.resposta === p.risco;
              return (
                <tr key={p.id} className="border-b border-papel-tinta/10">
                  <td className="py-2 pr-4">{p.texto}</td>
                  <td className={`py-2 text-right font-medium whitespace-nowrap ${alerta ? "text-[#b45309]" : ""}`}>
                    {r ? (r.resposta === "sim" ? "Sim" : "Não") : "—"}
                    {r?.detalhe && <span className="block font-normal opacity-70">{r.detalhe}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {f.observacoes && (
          <p className="mt-5 text-sm">
            <strong>Observações:</strong> {f.observacoes}
          </p>
        )}

        <div className="mt-6 space-y-3 text-sm leading-relaxed">
          <p>{TERMO}</p>
          <p>
            <strong>Uso de imagem:</strong> {f.autoriza_imagem ? TERMO_IMAGEM : "Não autorizado."}
          </p>
        </div>

        <footer className="mt-8 flex flex-col items-start gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- assinatura em data URL */}
          <img src={f.assinatura} alt={`Assinatura de ${f.clientes?.nome}`} className="h-24 w-auto" />
          <div className="w-72 max-w-full border-t border-papel-tinta/40 pt-1 text-xs opacity-70">
            {f.clientes?.nome}, assinado em {formatarDataHora(f.assinado_em)}
          </div>
        </footer>
      </article>
    </Pagina>
  );
}
