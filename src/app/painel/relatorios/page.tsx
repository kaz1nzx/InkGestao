import { Suspense } from "react";
import Link from "next/link";
import { buscarTudo, contexto, hojeSP, inicioDoDiaISO, partesSP, somarDias } from "@/lib/app";
import { formatarData, formatarMoeda, linkWhatsApp } from "@/lib/format";
import { Cabecalho, Carregando, Indicador, Pagina, Painel } from "@/components/ui/pagina";

export const metadata = { title: "Relatórios | inkgestao" };

type Props = PageProps<"/painel/relatorios">;

const PERIODOS = [
  { id: "30", rotulo: "30 dias", dias: 30 },
  { id: "90", rotulo: "3 meses", dias: 90 },
  { id: "365", rotulo: "12 meses", dias: 365 },
] as const;

export default function RelatoriosPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

/** Barras horizontais de série única: rótulo e valor em texto, barra só como apoio visual. */
function Barras({ itens, formato }: { itens: { rotulo: string; valor: number; detalhe?: string }[]; formato: (n: number) => string }) {
  const max = Math.max(...itens.map((i) => i.valor), 1);
  if (!itens.length) return <p className="text-sm text-fraco">Sem dados no período.</p>;
  return (
    <ul className="space-y-3.5">
      {itens.map((i) => (
        <li key={i.rotulo} title={`${i.rotulo}: ${formato(i.valor)}${i.detalhe ? ` (${i.detalhe})` : ""}`}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{i.rotulo}</span>
            <span className="shrink-0 tabular-nums">
              {formato(i.valor)}
              {i.detalhe && <span className="ml-1.5 text-fraco">{i.detalhe}</span>}
            </span>
          </div>
          <div className="h-2 rounded-full bg-superficie-2">
            <div className="barra-cresce h-full rounded-full bg-tinta" style={{ width: `${Math.max((i.valor / max) * 100, 1.5)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const periodo = PERIODOS.find((p) => p.id === sp.periodo) ?? PERIODOS[0];
  const hoje = hojeSP();
  const de = somarDias(hoje, -periodo.dias + 1);
  const deISO = inicioDoDiaISO(de);
  const ateISO = inicioDoDiaISO(somarDias(hoje, 1));

  const [{ data: porServico }, { data: ranking }, { data: semRetorno }, lista, { count: novos }, { data: orcs }] =
    await Promise.all([
      supabase.rpc("faturamento_por_servico", { p_de: deISO, p_ate: ateISO }),
      supabase.rpc("ranking_clientes", { p_de: deISO, p_ate: ateISO, p_limite: 8 }),
      supabase.rpc("clientes_sem_retorno", { p_dias: 90 }),
      buscarTudo((ini, fim) =>
        supabase
          .from("agendamentos_detalhados")
          .select("status, inicio, valor_total, profissional_nome")
          .gte("inicio", deISO)
          .lt("inicio", ateISO)
          .order("inicio")
          .order("id")
          .range(ini, fim),
      ),
      supabase.from("clientes").select("id", { count: "exact", head: true }).gte("created_at", deISO),
      supabase.from("orcamentos").select("status").gte("created_at", deISO),
    ]);

  const qtd = (n: number) => `${n} ${n === 1 ? "sessão" : "sessões"}`;
  const concluidas = lista.filter((s) => s.status === "concluido");
  const faturamento = concluidas.reduce((t, s) => t + Number(s.valor_total), 0);
  const faltas = lista.filter((s) => s.status === "faltou").length;
  const canceladas = lista.filter((s) => s.status === "cancelado").length;
  const marcadas = lista.length;
  const taxaFalta = marcadas ? Math.round(((faltas + canceladas) / marcadas) * 100) : 0;

  const orcamentos = orcs ?? [];
  const fechados = orcamentos.filter((o) => ["aprovado", "agendado", "concluido"].includes(o.status)).length;
  const conversao = orcamentos.length ? Math.round((fechados / orcamentos.length) * 100) : 0;

  const porTatuador = Object.entries(
    concluidas.reduce<Record<string, { valor: number; n: number }>>((acc, s) => {
      const k = s.profissional_nome ?? "Sem tatuador definido";
      acc[k] ??= { valor: 0, n: 0 };
      acc[k].valor += Number(s.valor_total);
      acc[k].n += 1;
      return acc;
    }, {}),
  )
    .map(([rotulo, v]) => ({ rotulo, valor: v.valor, detalhe: qtd(v.n) }))
    .sort((a, b) => b.valor - a.valor);

  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MAPA_DIA: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const porDia = Array(7).fill(0) as number[];
  const porHora: Record<string, number> = {};
  for (const s of lista.filter((x) => x.status !== "cancelado")) {
    const p = partesSP(new Date(s.inicio!));
    porDia[MAPA_DIA[p.weekday]] += 1;
    porHora[p.hour] = (porHora[p.hour] ?? 0) + 1;
  }
  const horarios = Object.entries(porHora)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([h, n]) => ({ rotulo: `${h}h`, valor: n }));

  return (
    <Pagina>
      <Cabecalho
        titulo="Relatórios"
        descricao={`De ${formatarData(de)} a ${formatarData(hoje)}`}
        acoes={
          <nav aria-label="Período" className="flex gap-1 rounded-full border border-borda p-1">
            {PERIODOS.map((p) => (
              <Link
                key={p.id}
                href={`/painel/relatorios?periodo=${p.id}`}
                aria-current={p.id === periodo.id ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm ${p.id === periodo.id ? "bg-tinta font-semibold text-preto" : "text-suave hover:text-texto"}`}
              >
                {p.rotulo}
              </Link>
            ))}
          </nav>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-5">
        <Indicador rotulo="Faturamento" valor={formatarMoeda(faturamento)} detalhe={`${qtd(concluidas.length)} ${concluidas.length === 1 ? "concluída" : "concluídas"}`} />
        <Indicador rotulo="Ticket médio" valor={formatarMoeda(concluidas.length ? faturamento / concluidas.length : 0)} />
        <Indicador rotulo="Faltas e cancelamentos" valor={`${taxaFalta}%`} detalhe={`${faltas} ${faltas === 1 ? "falta" : "faltas"} e ${canceladas} ${canceladas === 1 ? "cancelamento" : "cancelamentos"}`} />
        <Indicador rotulo="Conversão de orçamentos" valor={`${conversao}%`} detalhe={`${fechados} de ${orcamentos.length} fechados`} />
        <Indicador rotulo="Clientes novos" valor={String(novos ?? 0)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Painel titulo="Faturamento por serviço">
          <Barras
            formato={formatarMoeda}
            itens={(porServico ?? []).map((s) => ({ rotulo: s.servico, valor: Number(s.faturamento), detalhe: qtd(Number(s.atendimentos)) }))}
          />
        </Painel>
        <Painel titulo="Faturamento por tatuador">
          <Barras formato={formatarMoeda} itens={porTatuador} />
        </Painel>
        <Painel titulo="Sessões por dia da semana">
          <Barras formato={(n) => String(n)} itens={porDia.map((n, i) => ({ rotulo: DIAS[i], valor: n })).filter((d) => d.valor > 0)} />
        </Painel>
        <Painel titulo="Horários mais procurados">
          <Barras formato={qtd} itens={horarios} />
        </Painel>
        <Painel titulo="Clientes que mais investiram" semPadding>
          {ranking?.length ? (
            <ol className="divide-y divide-borda">
              {ranking.map((c, i) => (
                <li key={c.cliente_id}>
                  <Link href={`/painel/clientes/${c.cliente_id}`} className="flex items-center gap-4 px-5 py-3 text-sm hover:bg-superficie-2">
                    <span className="w-5 text-xs text-fraco">{i + 1}</span>
                    <span className="flex-1 truncate">{c.nome}</span>
                    <span className="text-fraco">{qtd(Number(c.atendimentos))}</span>
                    <span className="tabular-nums">{formatarMoeda(c.total)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="px-5 py-5 text-sm text-fraco">Sem sessões concluídas no período.</p>
          )}
        </Painel>
        <Painel titulo="Sem voltar há mais de 90 dias" semPadding>
          {semRetorno?.length ? (
            <ul className="divide-y divide-borda">
              {semRetorno.slice(0, 10).map((c) => {
                const zap = linkWhatsApp(c.telefone, `Oi, ${c.nome.split(" ")[0]}! Faz tempo que você não aparece no estúdio. Bora planejar a próxima?`);
                return (
                  <li key={c.cliente_id} className="flex items-center gap-4 px-5 py-3 text-sm">
                    <Link href={`/painel/clientes/${c.cliente_id}`} className="flex-1 truncate hover:underline">
                      {c.nome}
                    </Link>
                    <span className="text-fraco">última vez {formatarData(c.ultima_visita)}</span>
                    {zap && (
                      <a href={zap} target="_blank" rel="noreferrer" className="text-tinta-clara hover:underline">
                        chamar
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-5 text-sm text-fraco">Nenhum cliente sumido. Bom sinal.</p>
          )}
        </Painel>
      </div>
    </Pagina>
  );
}
