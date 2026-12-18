import { Suspense } from "react";
import Link from "next/link";
import { Wallet } from "lucide-react";
import { admin } from "@/lib/admin";
import { agoraMs, hojeSP, limitesDoMes, mesValido, partesSP, somarDias } from "@/lib/app";
import { formatarData, formatarMesAno, formatarMoeda, ROTULO_PLANO } from "@/lib/format";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import { Cabecalho, Carregando, Indicador, Navegador, Pagina, Painel, Status, Vazio } from "@/components/ui/pagina";

export const metadata = { title: "Financeiro | Administração inkgestao", robots: { index: false, follow: false } };

type Props = PageProps<"/admin/financeiro">;

const ROTULO_VENDA = {
  ativa: { texto: "Paga", cor: "bg-sucesso" },
  cancelada: { texto: "Cancelada, valor mantido", cor: "bg-alerta" },
  devolvida: { texto: "Devolvida", cor: "bg-erro" },
} as const;

export default function FinanceiroAdminPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

/** "YYYY-MM" de um instante, no horário de Brasília. */
function mesDe(iso: string) {
  const p = partesSP(new Date(iso));
  return `${p.year}-${p.month}`;
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await admin();
  const sp = await searchParams;
  const hoje = hojeSP();
  const mes = mesValido(sp.mes) ? sp.mes : hoje.slice(0, 7);
  const { primeiro, ultimo } = limitesDoMes(`${mes}-01`);

  const { data: vendas, error } = await supabase.rpc("admin_vendas");
  if (error) throw new Error(error.message);
  const todas = vendas ?? [];

  // Recebido = tudo o que foi vendido, menos o que você devolveu.
  const valeu = (v: (typeof todas)[number]) => v.status !== "devolvida";
  const doMes = todas.filter((v) => mesDe(v.criado_em) === mes);
  const recebidoMes = doMes.filter(valeu).reduce((t, v) => t + Number(v.valor), 0);
  const devolvidoMes = doMes.filter((v) => !valeu(v)).reduce((t, v) => t + Number(v.valor), 0);
  const recebidoTotal = todas.filter(valeu).reduce((t, v) => t + Number(v.valor), 0);

  // Receita por mês: cada assinatura em vigor dividida pelos meses do plano.
  const agora = agoraMs();
  const emVigor = todas.filter(
    (v) => v.status === "ativa" && new Date(v.inicio).getTime() <= agora && new Date(v.valido_ate).getTime() > agora,
  );
  const recorrente = emVigor.reduce((t, v) => t + Number(v.valor) / PLANO_PRO.ciclos[v.plano as Ciclo].meses, 0);
  const assinantes = new Set(emVigor.map((v) => v.conta_id ?? v.conta_email)).size;

  // Últimos 6 meses até o mês escolhido.
  const meses: string[] = [];
  let cursor = primeiro;
  for (let i = 0; i < 6; i++) {
    meses.unshift(cursor.slice(0, 7));
    cursor = limitesDoMes(somarDias(cursor, -1)).primeiro;
  }
  const porMes = meses.map((m) => ({
    mes: m,
    valor: todas.filter((v) => valeu(v) && mesDe(v.criado_em) === m).reduce((t, v) => t + Number(v.valor), 0),
  }));
  const maior = Math.max(...porMes.map((m) => m.valor), 1);

  const porPlano = (["mensal", "semestral", "anual"] as Ciclo[]).map((plano) => {
    const lista = doMes.filter((v) => valeu(v) && v.plano === plano);
    return { plano, qtd: lista.length, valor: lista.reduce((t, v) => t + Number(v.valor), 0) };
  });

  return (
    <Pagina>
      <Cabecalho
        titulo="Financeiro"
        descricao="O que entrou com as assinaturas que você colocou nas contas. Cancelar sem devolver mantém o valor aqui; devolver tira o valor da conta."
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Navegador
          anterior={`/admin/financeiro?mes=${limitesDoMes(somarDias(primeiro, -1)).primeiro.slice(0, 7)}`}
          proximo={`/admin/financeiro?mes=${somarDias(ultimo, 1).slice(0, 7)}`}
          hoje={`/admin/financeiro?mes=${hoje.slice(0, 7)}`}
          rotulo={formatarMesAno(primeiro)}
        />
      </div>

      <div className="mb-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <Indicador
          rotulo="Recebido no mês"
          valor={formatarMoeda(recebidoMes)}
          detalhe={`${doMes.filter(valeu).length} ${doMes.filter(valeu).length === 1 ? "assinatura vendida" : "assinaturas vendidas"}`}
          destaque
        />
        <Indicador rotulo="Devolvido no mês" valor={formatarMoeda(devolvidoMes)} detalhe="Não conta no recebido" />
        <Indicador
          rotulo="Receita por mês hoje"
          valor={formatarMoeda(recorrente)}
          detalhe={`${assinantes} ${assinantes === 1 ? "assinante ativo" : "assinantes ativos"}`}
        />
        <Indicador rotulo="Recebido desde o início" valor={formatarMoeda(recebidoTotal)} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Painel titulo="Últimos 6 meses">
          <ul className="space-y-3">
            {porMes.map((m) => (
              <li key={m.mes}>
                <div className="flex justify-between gap-3">
                  <span className={m.mes === mes ? "font-semibold" : ""}>{formatarMesAno(`${m.mes}-01`)}</span>
                  <span className="tabular-nums">{formatarMoeda(m.valor)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-superficie-2">
                  <div className="barra-cresce h-full rounded-full bg-tinta" style={{ width: `${(m.valor / maior) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Painel>

        <Painel titulo="Vendas do mês por plano">
          <ul className="divide-y divide-borda">
            {porPlano.map((p) => (
              <li key={p.plano} className="flex items-baseline justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <span>
                  {ROTULO_PLANO[p.plano]}
                  <span className="text-suave">, {p.qtd} {p.qtd === 1 ? "venda" : "vendas"}</span>
                </span>
                <span className="tabular-nums">{formatarMoeda(p.valor)}</span>
              </li>
            ))}
          </ul>
        </Painel>
      </div>

      <h2 className="titulo-app mb-3 text-2xl">Assinaturas vendidas em {formatarMesAno(primeiro).toLowerCase()}</h2>
      {doMes.length === 0 ? (
        <Vazio
          icone={Wallet}
          titulo="Nenhuma venda neste mês"
          texto="Quando você colocar uma assinatura numa conta, ela aparece aqui com o valor e a validade."
          acao={
            <Link href="/admin" className="btn-primary">
              Ir para as contas
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-borda overflow-hidden rounded-card border border-borda bg-superficie">
          {doMes.map((v) => {
            const s = ROTULO_VENDA[v.status];
            return (
              <li key={v.id} className="grid gap-x-6 gap-y-1.5 px-5 py-3.5 sm:grid-cols-[1.6fr_1fr_1fr_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="truncate font-medium">{v.conta_nome || v.conta_email}</p>
                  <p className="truncate text-sm text-fraco">
                    {v.conta_email}
                    {!v.conta_id && ", conta apagada"}
                  </p>
                </div>
                <p>
                  {ROTULO_PLANO[v.plano]}
                  <span className="block text-sm text-fraco">
                    {v.origem === "asaas" ? "paga pelo site" : "colocada por você"}, {formatarData(v.criado_em)}, vale até {formatarData(v.valido_ate)}
                  </span>
                </p>
                <Status cor={s.cor}>
                  {s.texto}
                  {v.cancelada_em && ` em ${formatarData(v.cancelada_em)}`}
                </Status>
                <p className={`text-lg font-semibold tabular-nums sm:text-right ${v.status === "devolvida" ? "text-fraco line-through" : ""}`}>
                  {formatarMoeda(v.valor)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Pagina>
  );
}
