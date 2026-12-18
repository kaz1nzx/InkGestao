import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { agoraMs, contexto, hojeSP, inicioDoDiaISO, limitesDoMes, partesSP, segundaDaSemana, somarDias } from "@/lib/app";
import { GradeSemana } from "./grade-semana";
import { CalendarioMes, diaDaSessao } from "./calendario-mes";
import { formatarDiaMes, formatarMesAno, formatarMoeda } from "@/lib/format";
import { Cabecalho, Carregando, Navegador, Pagina } from "@/components/ui/pagina";

export const metadata = { title: "Agenda | inkgestao" };

type Props = PageProps<"/painel/agenda">;

export default function AgendaPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Agenda searchParams={props.searchParams} />
    </Suspense>
  );
}

/** YYYY-MM-DD que existe de verdade no calendário (descarta 2026-13-01, 2026-02-31...). */
function dataValida(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const t = Date.parse(`${v}T12:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === v;
}

async function Agenda({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const hoje = hojeSP();

  // ?semana= vem de links antigos: abre a semana daquela data
  const legado = dataValida(sp.semana) ? sp.semana : null;
  const ver: "mes" | "semana" = sp.ver === "semana" || (legado && sp.ver !== "mes") ? "semana" : "mes";
  const mesPedido = typeof sp.mes === "string" && dataValida(`${sp.mes}-01`) ? sp.mes : null;
  const dia = dataValida(sp.dia)
    ? sp.dia
    : (legado ?? (mesPedido && !hoje.startsWith(mesPedido) ? `${mesPedido}-01` : hoje));
  const prof = typeof sp.tatuador === "string" ? sp.tatuador : "";
  const mostrarCanceladas = sp.canceladas === "1";

  // período mostrado
  const { primeiro, ultimo } = limitesDoMes(dia);
  const mes = dia.slice(0, 7);
  const segunda = segundaDaSemana(dia);
  const ini = ver === "mes" ? segundaDaSemana(primeiro) : segunda;
  const fim = ver === "mes" ? somarDias(segundaDaSemana(ultimo), 6) : somarDias(segunda, 6);
  const dias: string[] = [];
  for (let d = ini; d <= fim; d = somarDias(d, 1)) dias.push(d);

  let q = supabase
    .from("agendamentos_detalhados")
    .select("id, inicio, fim, status, cliente_nome, servico_nome, profissional_nome, profissional_cor, sinal_quitado, valor_sinal, valor_total, total_pago")
    .gte("inicio", inicioDoDiaISO(ini))
    .lt("inicio", inicioDoDiaISO(somarDias(fim, 1)))
    .order("inicio");
  if (prof) q = q.eq("profissional_id", prof);
  if (!mostrarCanceladas) q = q.not("status", "in", "(cancelado)");

  const [{ data: sessoes }, { data: equipe }] = await Promise.all([
    q,
    supabase.from("profissionais").select("id, nome, cor").eq("ativo", true).order("nome"),
  ]);

  // resumo do período (no mês, só os dias do próprio mês; canceladas e faltas não contam)
  const validas = (sessoes ?? []).filter(
    (s) => s.status !== "cancelado" && s.status !== "faltou" && (ver === "semana" || (s.inicio && diaDaSessao(s.inicio).startsWith(mes))),
  );
  const minutos = validas.reduce((t, s) => t + (new Date(s.fim!).getTime() - new Date(s.inicio!).getTime()) / 60_000, 0);
  const previsto = validas.reduce((t, s) => t + Number(s.valor_total ?? 0), 0);
  const semSinal = validas.filter((s) => s.status === "agendado" && Number(s.valor_sinal) > 0 && !s.sinal_quitado).length;
  const RESUMO = [
    { rotulo: "Sessões", valor: String(validas.length) },
    { rotulo: "Horas reservadas", valor: `${Math.round((minutos / 60) * 10) / 10}h`.replace(".", ",") },
    { rotulo: ver === "mes" ? "Previsto no mês" : "Previsto na semana", valor: formatarMoeda(previsto) },
    { rotulo: "Sinais pendentes", valor: String(semSinal), alerta: semSinal > 0 },
  ];

  /** Link para a própria agenda mantendo o que já está escolhido. Valor vazio tira o parâmetro. */
  const link = (params: Record<string, string> = {}) => {
    const atual: Record<string, string> = {
      ver: ver === "semana" ? "semana" : "",
      dia,
      tatuador: prof,
      canceladas: mostrarCanceladas ? "1" : "",
    };
    const u = new URLSearchParams(Object.entries({ ...atual, ...params }).filter(([, v]) => v !== ""));
    return `/painel/agenda?${u}`;
  };

  const navegacao =
    ver === "mes"
      ? {
          anterior: link({ dia: "", mes: somarDias(primeiro, -1).slice(0, 7) }),
          proximo: link({ dia: "", mes: somarDias(ultimo, 1).slice(0, 7) }),
          rotulo: formatarMesAno(dia),
        }
      : {
          anterior: link({ dia: somarDias(segunda, -7) }),
          proximo: link({ dia: somarDias(segunda, 7) }),
          rotulo: `${formatarDiaMes(`${segunda}T12:00:00Z`)} – ${formatarDiaMes(`${fim}T12:00:00Z`)}`,
        };

  const agora = partesSP(new Date(agoraMs()));
  const agoraMin = Number(agora.hour) * 60 + Number(agora.minute);
  const pilula = (ativo: boolean) =>
    `inline-flex items-center gap-2 rounded-[4px] border px-3 py-1.5 text-sm ${ativo ? "border-tinta text-texto" : "border-borda text-suave hover:text-texto"}`;

  return (
    <Pagina>
      <Cabecalho
        titulo="Agenda"
        descricao={
          ver === "mes"
            ? "Todas as sessões do estúdio no calendário do mês. Escolha um dia para ver os horários ou marcar uma sessão."
            : "A semana dividida em horários. Para ver o mês inteiro, toque em Mês."
        }
        acoes={
          <Link href="/painel/agenda/nova" className="btn-primary">
            <Plus className="size-5" /> Marcar sessão
          </Link>
        }
      />

      <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {RESUMO.map((r) => (
          <div key={r.rotulo} className={`border-l-2 py-1 pl-4 ${r.alerta ? "border-alerta" : "border-borda"}`}>
            <dt className="text-sm text-suave">{r.rotulo}</dt>
            <dd className={`mt-1 text-2xl font-bold sm:text-[1.75rem] ${r.alerta ? "text-alerta" : ""}`}>{r.valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <nav aria-label="Ver por" className="flex rounded-[4px] border border-borda p-1">
            {(
              [
                ["mes", "Mês"],
                ["semana", "Semana"],
              ] as const
            ).map(([v, nome]) => (
              <Link
                key={v}
                href={link({ ver: v === "semana" ? "semana" : "" })}
                aria-current={ver === v ? "page" : undefined}
                className={`inline-flex h-10 items-center rounded-[3px] px-4 font-semibold ${
                  ver === v ? "bg-tinta text-preto" : "text-suave hover:bg-tinta/10 hover:text-texto"
                }`}
              >
                {nome}
              </Link>
            ))}
          </nav>
          <Navegador {...navegacao} hoje={link({ dia: hoje })} />
        </div>

        {equipe && equipe.length > 0 && (
          <nav aria-label="Filtrar por tatuador" className="flex flex-wrap gap-1.5">
            <Link href={link({ tatuador: "" })} className={pilula(!prof)}>
              Todos
            </Link>
            {equipe.map((p) => (
              <Link key={p.id} href={link({ tatuador: p.id })} className={pilula(prof === p.id)}>
                <span className="size-2 rounded-full" style={{ background: p.cor }} />
                {p.nome}
              </Link>
            ))}
          </nav>
        )}
      </div>

      {ver === "mes" ? (
        <CalendarioMes
          dias={dias}
          mes={mes}
          hoje={hoje}
          selecionado={dia}
          sessoes={sessoes ?? []}
          linkDia={(d) => link({ dia: d })}
          linkSemana={link({ ver: "semana" })}
        />
      ) : (
        <GradeSemana dias={dias} hoje={hoje} agoraMin={agoraMin} sessoes={sessoes ?? []} />
      )}

      <p className="mt-4 text-sm text-fraco">
        <Link href={link({ canceladas: mostrarCanceladas ? "" : "1" })} className="hover:text-texto">
          {mostrarCanceladas ? "Esconder canceladas" : "Mostrar canceladas"}
        </Link>
      </p>
    </Pagina>
  );
}
