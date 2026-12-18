import { Suspense } from "react";
import { contexto } from "@/lib/app";
import { PERGUNTAS, TERMO, TERMO_IMAGEM } from "@/lib/anamnese";
import { Cabecalho, Carregando, Pagina } from "@/components/ui/pagina";
import { AreaTexto, Caixa, Selecao } from "@/components/ui/campos";
import { Formulario } from "@/components/ui/formulario";
import { CampoAssinatura } from "../assinatura";
import { salvarAnamnese } from "../actions";

export const metadata = { title: "Nova anamnese | inkgestao" };

type Props = PageProps<"/painel/anamnese/nova">;

export default function NovaAnamnesePage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const { data: clientes } = await supabase.from("clientes").select("id, nome").order("nome");

  return (
    <Pagina estreita>
      <Cabecalho
        titulo="Ficha de anamnese"
        descricao="Entregue o celular ou tablet ao cliente para responder e assinar."
        voltar={{ href: "/painel/anamnese", rotulo: "Anamnese e termos" }}
      />

      <Formulario acao={salvarAnamnese} botao="Salvar ficha assinada" className="space-y-6">
        <div className="card">
          <Selecao
            label="Cliente"
            name="cliente_id"
            required
            vazio="Escolha o cliente"
            defaultValue={typeof sp.cliente === "string" ? sp.cliente : undefined}
            opcoes={(clientes ?? []).map((c) => ({ valor: c.id, rotulo: c.nome }))}
          />
        </div>

        <fieldset className="card p-0">
          <legend className="sr-only">Perguntas de saúde</legend>
          <ol className="divide-y divide-borda">
            {PERGUNTAS.map((p, i) => (
              <li key={p.id} className="px-5 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[15px]">
                    <span className="mr-2 text-xs text-fraco">{String(i + 1).padStart(2, "0")}</span>
                    {p.texto}
                  </p>
                  <div className="flex shrink-0 gap-2" role="radiogroup" aria-label={p.texto}>
                    {(["sim", "nao"] as const).map((r) => (
                      <label key={r} className="cursor-pointer">
                        <input type="radio" name={`p_${p.id}`} value={r} required className="peer sr-only" />
                        <span className="inline-flex h-10 min-w-16 items-center justify-center rounded-full border border-borda px-4 text-sm text-suave peer-checked:border-tinta peer-checked:bg-tinta peer-checked:font-semibold peer-checked:text-preto peer-focus-visible:ring-2 peer-focus-visible:ring-tinta-clara">
                          {r === "sim" ? "Sim" : "Não"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                {"detalhe" in p && p.detalhe && (
                  <input name={`d_${p.id}`} placeholder="Se sim, qual?" className="input mt-3 h-10 text-sm" />
                )}
              </li>
            ))}
          </ol>
        </fieldset>

        <div className="card space-y-4">
          <AreaTexto label="Algo mais que o tatuador deva saber?" name="observacoes" opcional rows={2} />
          <div className="rounded-md bg-fundo p-4 text-sm leading-relaxed text-suave">{TERMO}</div>
          <Caixa label="Li e aceito o termo de consentimento" name="aceita_termo" />
          <Caixa label="Autorizo o uso de imagem" name="autoriza_imagem" dica={TERMO_IMAGEM} />
          <CampoAssinatura name="assinatura" />
        </div>
      </Formulario>
    </Pagina>
  );
}
