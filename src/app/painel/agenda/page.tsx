import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { agoraMs, contexto, hojeSP, inicioDoDiaISO, partesSP, segundaDaSemana, somarDias } from "@/lib/app";
import { GradeSemana } from "./grade-semana";
import { formatarDiaMes, formatarMoeda } from "@/lib/format";
import { Cabecalho, Carregando, Navegador, Pagina } from "@/components/ui/pagina";

export const metadata = { title: "Agenda | inkgestao" };

type Props = PageProps<"/painel/agenda">;

export default function AgendaPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Semana searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Semana({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const hoje = hojeSP();
  const base = typeof sp.semana === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.semana) ? sp.semana : hoje;
  const segunda = segundaDaSemana(base);
  const prof = typeof sp.tatuador === "string" ? sp.tatuador : "";
  const mostrarCanceladas = sp.canceladas === "1";

  let q = supabase
    .from("agendamentos_detalhados")
    .select("id, inicio, fim, status, cliente_nome, servico_nome, profissional_nome, profissional_cor, sinal_quitado, valor_sinal, valor_total")
    .gte("inicio", inicioDoDiaISO(segunda))
    .lt("inicio", inicioDoDiaISO(somarDias(segunda, 7)))
    .order("inicio");
  if (prof) q = q.eq("profissional_id", prof);
  if (!mostrarCanceladas) q = q.not("status", "in", "(cancelado)");

  const [{ data: sessoes }, { data: equipe }] = await Promise.all([
    q,
    supabase.from("profissionais").select("id, nome, cor").eq("ativo", true).order("nome"),
  ]);

  const dias = Array.from({ length: 7 }, (_, i) => somarDias(segunda, i));
  const agora = partesSP(new Date(agoraMs()));
  const agoraMin = Number(agora.hour) * 60 + Number(agora.minute);

  // resumo da semana (canceladas e faltas não contam)
  const validas = (sessoes ?? []).filter((s) => s.status !== "cancelado" && s.status !== "faltou");
  const minutos = validas.reduce((t, s) => t + (new Date(s.fim!).getTime() - new Date(s.inicio!).getTime()) / 60_000, 0);
  const previsto = validas.reduce((t, s) => t + Number(s.valor_total ?? 0), 0);
  const semSinal = validas.filter((s) => s.status === "agendado" && Number(s.valor_sinal) > 0 && !s.sinal_quitado).length;
  const RESUMO = [
    { rotulo: "Sessões", valor: String(validas.length) },
    { rotulo: "Horas reservadas", valor: `${Math.round((minutos / 60) * 10) / 10}h`.replace(".", ",") },
    { rotulo: "Previsto na semana", valor: formatarMoeda(previsto) },
    { rotulo: "Sinais pendentes", valor: String(semSinal), alerta: semSinal > 0 },
  ];

  const link = (params: Record<string, string>) => {
    const u = new URLSearchParams({ semana: segunda, ...(prof && { tatuador: prof }), ...params });
    return `/painel/agenda?${u}`;
  };
  const ultimoDia = somarDias(segunda, 6);
  const rotulo = `${formatarDiaMes(`${segunda}T12:00:00Z`)} – ${formatarDiaMes(`${ultimoDia}T12:00:00Z`)}`;

  return (
    <Pagina>
      <Cabecalho
        sobre={segunda <= hoje && hoje <= ultimoDia ? "Esta semana" : rotulo}
        titulo="Agenda"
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
        <Navegador
          anterior={link({ semana: somarDias(segunda, -7) })}
          proximo={link({ semana: somarDias(segunda, 7) })}
          hoje={link({ semana: hoje })}
          rotulo={rotulo}
        />
        {equipe && equipe.length > 0 && (
          <nav aria-label="Filtrar por tatuador" className="flex flex-wrap gap-1.5">
            <Link
              href={`/painel/agenda?semana=${segunda}`}
              className={`rounded-[4px] border px-3 py-1.5 text-sm ${!prof ? "border-tinta text-texto" : "border-borda text-suave hover:text-texto"}`}
            >
              Todos
            </Link>
            {equipe.map((p) => (
              <Link
                key={p.id}
                href={`/painel/agenda?semana=${segunda}&tatuador=${p.id}`}
                className={`inline-flex items-center gap-2 rounded-[4px] border px-3 py-1.5 text-sm ${prof === p.id ? "border-tinta text-texto" : "border-borda text-suave hover:text-texto"}`}
              >
                <span className="size-2 rounded-full" style={{ background: p.cor }} />
                {p.nome}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <GradeSemana dias={dias} hoje={hoje} agoraMin={agoraMin} sessoes={sessoes ?? []} />

      <p className="mt-4 text-sm text-fraco">
        <Link href={link({ canceladas: mostrarCanceladas ? "0" : "1" })} className="hover:text-texto">
          {mostrarCanceladas ? "Esconder canceladas" : "Mostrar canceladas"}
        </Link>
      </p>
    </Pagina>
  );
}
