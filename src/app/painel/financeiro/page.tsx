import { Suspense } from "react";
import Link from "next/link";
import { Download, Trash2 } from "lucide-react";
import { contexto, hojeSP, mesValido, inicioDoDiaISO, limitesDoMes, somarDias } from "@/lib/app";
import { CATEGORIAS_DESPESA, FORMAS_PAGAMENTO, formatarData, formatarMesAno, formatarMoeda } from "@/lib/format";
import { Cabecalho, Carregando, Indicador, Navegador, Pagina, Painel } from "@/components/ui/pagina";
import { Caixa, Campo, CampoMoeda, Grade, Selecao } from "@/components/ui/campos";
import { BotaoConfirmar, Formulario } from "@/components/ui/formulario";
import { alternarPaga, apagarDespesa, lancarDespesa } from "./actions";

export const metadata = { title: "Financeiro | inkgestao" };

type Props = PageProps<"/painel/financeiro">;

export default function FinanceiroPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const hoje = hojeSP();
  const mes = mesValido(sp.mes) ? sp.mes : hoje.slice(0, 7);
  const { primeiro, ultimo } = limitesDoMes(`${mes}-01`);

  const [{ data: recebimentos }, { data: despesas }, { data: concluidas }, { data: aReceber }] = await Promise.all([
    supabase
      .from("pagamentos")
      .select("id, valor, tipo, forma, pago_em, agendamento_id, agendamentos(clientes(nome))")
      .gte("pago_em", primeiro)
      .lte("pago_em", ultimo)
      .order("pago_em", { ascending: false }),
    supabase.from("despesas").select("*").gte("data", primeiro).lte("data", ultimo).order("data", { ascending: false }),
    supabase
      .from("agendamentos")
      .select("valor_total")
      .eq("status", "concluido")
      .gte("inicio", inicioDoDiaISO(primeiro))
      .lt("inicio", inicioDoDiaISO(somarDias(ultimo, 1))),
    supabase.from("agendamentos_detalhados").select("saldo_devedor").eq("status", "concluido").gt("saldo_devedor", 0),
  ]);

  const recebido = (recebimentos ?? []).reduce((t, p) => t + Number(p.valor), 0);
  const sinais = (recebimentos ?? []).filter((p) => p.tipo === "sinal").reduce((t, p) => t + Number(p.valor), 0);
  const totalDespesas = (despesas ?? []).reduce((t, d) => t + Number(d.valor), 0);
  const aPagar = (despesas ?? []).filter((d) => !d.paga).reduce((t, d) => t + Number(d.valor), 0);
  const faturamento = (concluidas ?? []).reduce((t, a) => t + Number(a.valor_total), 0);
  const emAberto = (aReceber ?? []).reduce((t, a) => t + Number(a.saldo_devedor ?? 0), 0);
  const ticket = concluidas?.length ? faturamento / concluidas.length : 0;

  const porForma = Object.entries(
    (recebimentos ?? []).reduce<Record<string, number>>((acc, p) => {
      const f = p.forma ?? "outro";
      acc[f] = (acc[f] ?? 0) + Number(p.valor);
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const mesAnterior = limitesDoMes(somarDias(primeiro, -1)).primeiro.slice(0, 7);
  const mesSeguinte = somarDias(ultimo, 1).slice(0, 7);

  return (
    <Pagina>
      <Cabecalho
        titulo="Financeiro"
        voltar={sp.de === "inicio" ? { href: "/painel", rotulo: "Início" } : undefined}
        descricao="Tudo o que entrou e saiu do estúdio no mês. Os pagamentos das sessões entram sozinhos; as despesas você lança aqui."
        acoes={
          <a href={`/painel/financeiro/exportar?mes=${mes}`} className="btn-secondary">
            <Download className="size-4" /> Baixar planilha do mês
          </a>
        }
      />

      <div className="mb-5">
        <Navegador
          anterior={`/painel/financeiro?mes=${mesAnterior}`}
          proximo={`/painel/financeiro?mes=${mesSeguinte}`}
          hoje={`/painel/financeiro?mes=${hoje.slice(0, 7)}`}
          rotulo={formatarMesAno(primeiro)}
        />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        <Indicador rotulo="Entrou no caixa" valor={formatarMoeda(recebido)} detalhe={`${formatarMoeda(sinais)} em sinais`} />
        <Indicador rotulo="Despesas" valor={formatarMoeda(totalDespesas)} detalhe={aPagar > 0 ? `${formatarMoeda(aPagar)} a pagar` : "tudo pago"} />
        <Indicador rotulo="Resultado do caixa" valor={formatarMoeda(recebido - totalDespesas)} destaque />
        <Indicador rotulo="A receber de clientes" valor={formatarMoeda(emAberto)} detalhe="saldo de sessões concluídas" />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Painel titulo="Resumo do mês (DRE simples)" className="lg:col-span-2">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-borda">
              <tr>
                <td className="py-2.5">Faturamento (sessões concluídas)</td>
                <td className="py-2.5 text-right tabular-nums">{formatarMoeda(faturamento)}</td>
              </tr>
              {Object.entries(CATEGORIAS_DESPESA).map(([cat, rotulo]) => {
                const v = (despesas ?? []).filter((d) => d.categoria === cat).reduce((t, d) => t + Number(d.valor), 0);
                if (!v) return null;
                return (
                  <tr key={cat} className="text-suave">
                    <td className="py-2.5 pl-4">(−) {rotulo}</td>
                    <td className="py-2.5 text-right tabular-nums">{formatarMoeda(-v)}</td>
                  </tr>
                );
              })}
              <tr className="font-semibold">
                <td className="py-3">Lucro estimado</td>
                <td className={`py-3 text-right tabular-nums ${faturamento - totalDespesas < 0 ? "text-erro" : ""}`}>
                  {formatarMoeda(faturamento - totalDespesas)}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-xs text-fraco">
            {concluidas?.length === 1 ? "1 sessão concluída" : `${concluidas?.length ?? 0} sessões concluídas`}, ticket médio {formatarMoeda(ticket)}
          </p>
        </Painel>

        <Painel titulo="Por forma de pagamento">
          {porForma.length ? (
            <ul className="space-y-3 text-sm">
              {porForma.map(([forma, v]) => (
                <li key={forma}>
                  <div className="flex justify-between">
                    <span>{FORMAS_PAGAMENTO[forma as keyof typeof FORMAS_PAGAMENTO] ?? forma}</span>
                    <span className="tabular-nums">{formatarMoeda(v)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-superficie-2">
                    <div className="barra-cresce h-full rounded-full bg-tinta" style={{ width: `${(v / recebido) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-fraco">Nenhum recebimento no mês.</p>
          )}
        </Painel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Painel titulo="Recebimentos" semPadding>
          {recebimentos?.length ? (
            <ul className="divide-y divide-borda">
              {recebimentos.map((p) => (
                <li key={p.id}>
                  <Link href={`/painel/agenda/${p.agendamento_id}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-superficie-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.agendamentos?.clientes?.nome ?? "Cliente"}</p>
                      <p className="text-fraco">
                        {p.tipo === "sinal" ? "Sinal" : "Sessão"} em {formatarData(p.pago_em)}, via{" "}
                        {FORMAS_PAGAMENTO[(p.forma ?? "outro") as keyof typeof FORMAS_PAGAMENTO]}
                      </p>
                    </div>
                    <span className="font-medium text-sucesso tabular-nums">+{formatarMoeda(p.valor)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-5 text-sm text-fraco">Os pagamentos registrados nas sessões aparecem aqui.</p>
          )}
        </Painel>

        <div className="space-y-4">
          <Painel titulo="Despesas" semPadding>
            {despesas?.length ? (
              <ul className="divide-y divide-borda">
                {despesas.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                    {d.acerto_id ? (
                      <span className="flex size-5 items-center justify-center rounded-md border border-sucesso bg-sucesso text-preto" aria-hidden="true">✓</span>
                    ) : (
                    <form action={alternarPaga.bind(null, d.id, !d.paga)}>
                      <button
                        title={d.paga ? "Marcar como não paga" : "Marcar como paga"}
                        className={`flex size-5 items-center justify-center rounded-md border ${d.paga ? "border-sucesso bg-sucesso text-preto" : "border-fraco"}`}
                      >
                        {d.paga && "✓"}
                        <span className="sr-only">{d.paga ? "Paga" : "A pagar"}</span>
                      </button>
                    </form>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`truncate font-medium ${d.paga ? "" : "text-alerta"}`}>{d.descricao}</p>
                      <p className="text-fraco">
                        {formatarData(d.data)}, {CATEGORIAS_DESPESA[d.categoria as keyof typeof CATEGORIAS_DESPESA] ?? d.categoria}
                        {!d.paga && ", a pagar"}
                      </p>
                    </div>
                    <span className="tabular-nums">−{formatarMoeda(d.valor)}</span>
                    {d.acerto_id ? (
                      <Link href={`/painel/comissoes?mes=${d.data.slice(0, 7)}`} className="btn-ghost h-9 px-2 text-sm">
                        Ver em Comissões
                      </Link>
                    ) : (
                    <BotaoConfirmar acao={apagarDespesa.bind(null, d.id)} pergunta={`Apagar "${d.descricao}"?`} className="btn-ghost px-2 text-fraco">
                      <Trash2 className="size-4" />
                      <span className="sr-only">Apagar</span>
                    </BotaoConfirmar>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-5 text-sm text-fraco">Nenhuma despesa lançada neste mês.</p>
            )}
          </Painel>

          <Painel titulo="Lançar despesa">
            <div id="nova-despesa" className="scroll-mt-24" />
            <Formulario acao={lancarDespesa} botao="Lançar" limpar>
              <Campo label="Descrição" name="descricao" required placeholder="Ex.: Cartuchos 3RL" />
              <Grade colunas={3}>
                <CampoMoeda label="Valor" name="valor" required />
                <Selecao
                  label="Categoria"
                  name="categoria"
                  defaultValue="material"
                  opcoes={Object.entries(CATEGORIAS_DESPESA)
                    // comissão entra sozinha quando o acerto é registrado em Comissões
                    .filter(([valor]) => valor !== "comissoes")
                    .map(([valor, rotulo]) => ({ valor, rotulo }))}
                />
                <Campo label="Data" name="data" type="date" defaultValue={mes === hoje.slice(0, 7) ? hoje : primeiro} />
              </Grade>
              <Caixa label="Já está paga" name="paga" defaultChecked />
            </Formulario>
          </Painel>
        </div>
      </div>
    </Pagina>
  );
}
