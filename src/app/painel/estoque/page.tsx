import { Suspense } from "react";
import { Package, Trash2, TriangleAlert } from "lucide-react";
import { contexto } from "@/lib/app";
import { CATEGORIAS_PRODUTO, formatarData, formatarMoeda } from "@/lib/format";
import { Cabecalho, Carregando, Indicador, Pagina, Painel, Vazio , RotuloAbrir } from "@/components/ui/pagina";
import { Campo, CampoMoeda, Grade, Selecao } from "@/components/ui/campos";
import { BotaoConfirmar, Formulario } from "@/components/ui/formulario";
import type { Tables } from "@/lib/database.types";
import { apagarProduto, movimentar, salvarProduto } from "./actions";

export const metadata = { title: "Estoque | inkgestao" };

export default function EstoquePage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}

const fmtQtd = (n: number) => Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 2 });

function CamposProduto({ p }: { p?: Tables<"produtos"> }) {
  return (
    <>
      <Campo label="Produto" name="nome" required defaultValue={p?.nome} placeholder="Ex.: Cartucho 5RL 0.35" />
      <Grade>
        <Selecao
          label="Categoria"
          name="categoria"
          defaultValue={p?.categoria ?? "agulhas"}
          opcoes={Object.entries(CATEGORIAS_PRODUTO).map(([valor, rotulo]) => ({ valor, rotulo }))}
        />
        <Campo label="Unidade" name="unidade" defaultValue={p?.unidade} placeholder="un, cx, ml" />
      </Grade>
      <Grade colunas={p ? 2 : 3}>
        {!p && <Campo label="Quantidade atual" name="quantidade" inputMode="decimal" placeholder="0" />}
        <Campo label="Estoque mínimo" name="estoque_minimo" inputMode="decimal" defaultValue={p?.estoque_minimo ? String(p.estoque_minimo).replace(".", ",") : undefined} placeholder="0" dica="Abaixo disso, avisa para repor." />
        <CampoMoeda label="Custo unitário" name="custo_unitario" defaultValue={p?.custo_unitario} />
      </Grade>
    </>
  );
}

async function Conteudo() {
  const { supabase } = await contexto();
  const [{ data: produtos }, { data: movimentos }] = await Promise.all([
    supabase.from("produtos").select("*").eq("ativo", true).order("categoria").order("nome"),
    supabase
      .from("estoque_movimentos")
      .select("id, tipo, quantidade, observacao, created_at, produtos(nome, unidade)")
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  const lista = produtos ?? [];
  const baixos = lista.filter((p) => Number(p.quantidade) <= Number(p.estoque_minimo) && Number(p.estoque_minimo) > 0);
  const valorEstoque = lista.reduce((t, p) => t + Math.max(Number(p.quantidade), 0) * Number(p.custo_unitario), 0);

  return (
    <Pagina>
      <Cabecalho titulo="Estoque" descricao="Materiais do estúdio, com alerta de reposição." />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Indicador rotulo="Itens cadastrados" valor={String(lista.length)} />
        <Indicador rotulo="Para repor" valor={String(baixos.length)} destaque={baixos.length > 0} />
        <Indicador rotulo="Valor em estoque" valor={formatarMoeda(valorEstoque)} detalhe="pelo custo unitário" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          {lista.length === 0 ? (
            <Vazio icone={Package} titulo="Nenhum produto cadastrado" texto="Cadastre agulhas, tintas e descartáveis para saber quando repor." />
          ) : (
            lista.map((p) => {
              const baixo = baixos.includes(p);
              return (
                <details key={p.id} className="group/abre rounded-card border border-borda bg-superficie">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0 flex-1">
                      <p className="text-[1.0625rem] font-semibold">{p.nome}</p>
                      <p className="text-suave">{CATEGORIAS_PRODUTO[p.categoria as keyof typeof CATEGORIAS_PRODUTO]}</p>
                    </div>
                    {baixo && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-alerta">
                        <TriangleAlert className="size-5" /> Hora de repor
                      </span>
                    )}
                    <span className={`text-lg font-semibold tabular-nums ${Number(p.quantidade) < 0 ? "text-erro" : ""}`}>
                      {fmtQtd(p.quantidade)} <span className="text-base font-normal text-suave">{p.unidade}</span>
                    </span>
                    <RotuloAbrir abrir="Dar baixa ou editar" />
                  </summary>
                  <div className="grid gap-5 border-t border-borda p-5 md:grid-cols-2">
                    <div>
                      <h3 className="mb-3 text-sm font-medium">Movimentar</h3>
                      <Formulario acao={movimentar.bind(null, p.id)} botao="Registrar" limpar compacto>
                        <Grade>
                          <Selecao
                            label="Tipo"
                            name="tipo"
                            defaultValue="saida"
                            opcoes={[
                              { valor: "saida", rotulo: "Saída (uso)" },
                              { valor: "entrada", rotulo: "Entrada (compra)" },
                              { valor: "ajuste", rotulo: "Contagem (ajuste)" },
                            ]}
                          />
                          <Campo label="Quantidade" name="quantidade" inputMode="decimal" required />
                        </Grade>
                        <Campo label="Observação" name="observacao" opcional placeholder="Sessão da Marina, compra no fornecedor…" />
                      </Formulario>
                    </div>
                    <div>
                      <h3 className="mb-3 text-sm font-medium">Dados do produto</h3>
                      <Formulario acao={salvarProduto.bind(null, p.id)} compacto>
                        <CamposProduto p={p} />
                      </Formulario>
                      <div className="mt-3">
                        <BotaoConfirmar acao={apagarProduto.bind(null, p.id)} pergunta={`Apagar "${p.nome}" e o histórico de movimentos?`}>
                          <Trash2 className="size-4" /> Apagar produto
                        </BotaoConfirmar>
                      </div>
                    </div>
                  </div>
                </details>
              );
            })
          )}
        </div>

        <div className="space-y-4">
          <Painel titulo="Novo produto">
            <Formulario acao={salvarProduto.bind(null, null)} botao="Cadastrar" limpar>
              <CamposProduto />
            </Formulario>
          </Painel>

          {movimentos && movimentos.length > 0 && (
            <Painel titulo="Últimos movimentos" semPadding>
              <ul className="divide-y divide-borda text-sm">
                {movimentos.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 px-5 py-2.5">
                    <span
                      className={`w-14 text-xs ${m.tipo ==="entrada" ? "text-sucesso" : m.tipo === "saida" ? "text-alerta" : "text-info"}`}
                    >
                      {m.tipo === "entrada" ? "+ entr." : m.tipo === "saida" ? "− saída" : "= ajuste"}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{m.produtos?.nome}</span>
                    <span className="tabular-nums">{fmtQtd(m.quantidade)}</span>
                    <span className="hidden text-fraco sm:inline">{formatarData(m.created_at)}</span>
                  </li>
                ))}
              </ul>
            </Painel>
          )}
        </div>
      </div>
    </Pagina>
  );
}
