import Link from "next/link";
import { Plus } from "lucide-react";
import { partesSP } from "@/lib/app";
import { COR_STATUS, formatarDiaLongo, formatarHora, ROTULO_STATUS } from "@/lib/format";
import { corDaSessao, SeloPago, sessaoPaga, type SessaoGrade } from "./grade-semana";
import { MostrarDia } from "./mostrar-dia";

type Props = {
  dias: string[]; // grade completa, de segunda a domingo (35 ou 42 datas)
  mes: string; // YYYY-MM exibido
  hoje: string;
  selecionado: string;
  sessoes: SessaoGrade[];
  linkDia: (dia: string) => string;
  linkSemana: string;
};

const NOMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const POR_CELULA = 3; // sessões visíveis dentro do quadradinho no computador

/** Data (YYYY-MM-DD) em que a sessão começa, no horário de Brasília. */
export function diaDaSessao(iso: string): string {
  const p = partesSP(new Date(iso));
  return `${p.year}-${p.month}-${p.day}`;
}

const sessoes = (n: number) => (n === 1 ? "1 sessão" : `${n} sessões`);
const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function CalendarioMes({ dias, mes, hoje, selecionado, sessoes: lista, linkDia, linkSemana }: Props) {
  const porDia = new Map<string, SessaoGrade[]>();
  for (const s of lista) {
    if (!s.inicio) continue;
    const d = diaDaSessao(s.inicio);
    porDia.set(d, [...(porDia.get(d) ?? []), s]);
  }
  const doDia = porDia.get(selecionado) ?? [];
  const longo = (d: string) => formatarDiaLongo(`${d}T12:00:00Z`);

  return (
    <div className="grid gap-6">
      <div>
        <p className="mb-3 text-suave">
          <span className="lg:hidden">O número embaixo do dia mostra quantas sessões ele tem. Toque num dia para ver os horários.</span>
          <span className="hidden lg:inline">Clique num dia para ver os horários dele. Clique numa sessão para abrir.</span>
        </p>

        <div className="overflow-hidden rounded-card border border-borda">
          <div className="grid grid-cols-7 border-b border-borda bg-superficie-2" aria-hidden="true">
            {NOMES.map((n, i) => (
              <span key={n} className={`py-2.5 text-center font-semibold ${i > 4 ? "text-suave" : ""}`}>
                {n}
              </span>
            ))}
          </div>

          <ol className="grid grid-cols-7 gap-px bg-borda">
            {dias.map((d) => {
              const noMes = d.startsWith(mes);
              const ehHoje = d === hoje;
              const ehSel = d === selecionado;
              const daqui = porDia.get(d) ?? [];
              const ativas = daqui.filter((s) => s.status !== "cancelado" && s.status !== "faltou").length;
              const visiveis = daqui.slice(0, POR_CELULA);
              const resto = daqui.length - visiveis.length;
              const rotulo = `${longo(d)}${ehHoje ? ", hoje" : ""}${ehSel ? ", escolhido" : ""}.${daqui.length ? sessoes(daqui.length) : "Nenhuma sessão"}`;

              return (
                <li
                  key={d}
                  className={`relative flex min-h-[5.5rem] flex-col items-center p-1.5 lg:min-h-44 lg:items-stretch lg:p-2 ${
                    ehSel ? "bg-superficie-2" : noMes ? "bg-superficie" : "bg-fundo"
                  }`}
                >
                  {/* o quadradinho inteiro escolhe o dia */}
                  <Link
                    href={linkDia(d)}
                    scroll={false}
                    aria-label={rotulo}
                    aria-current={ehHoje ? "date" : undefined}
                    className={`absolute inset-0 hover:bg-tinta/[0.06] ${ehSel ? "ring-2 ring-tinta ring-inset" : ""}`}
                  />

                  <span
                    aria-hidden="true"
                    className={`pointer-events-none relative flex size-9 items-center justify-center rounded-full text-lg font-bold tabular-nums ${
                      ehHoje ? "bg-tinta text-preto" : noMes ? "text-texto" : "text-fraco"
                    }`}
                  >
                    {Number(d.slice(8))}
                  </span>

                  {/* celular e tablet: só a contagem */}
                  {daqui.length > 0 && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none relative mt-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full border px-1.5 text-sm font-bold lg:hidden ${
                        ativas ? "border-tinta text-texto" : "border-borda text-fraco"
                      }`}
                    >
                      {daqui.length}
                    </span>
                  )}

                  {/* computador: as sessões dentro do dia */}
                  {visiveis.length > 0 && (
                    <ul className="pointer-events-none relative mt-1 hidden space-y-1 lg:block">
                      {visiveis.map((s) => {
                        const cor = corDaSessao(s);
                        const paga = sessaoPaga(s);
                        const apagada = s.status === "cancelado" || s.status === "faltou";
                        return (
                          <li key={s.id}>
                            <Link
                              href={`/painel/agenda/${s.id}`}
                              title={`${formatarHora(s.inicio)} ${s.cliente_nome ?? ""}`}
                              className={`pointer-events-auto block rounded-[4px] border-l-[3px] px-1.5 py-1 leading-tight hover:brightness-125 ${
                                apagada ? "line-through opacity-50" : ""
                              }`}
                              style={{ borderLeftColor: cor, background: `color-mix(in oklab, ${cor} 20%, var(--ink-superficie))` }}
                            >
                              <span className="flex items-baseline justify-between gap-1 text-sm">
                                <span className="tabular-nums text-suave">{formatarHora(s.inicio)}</span>
                                {paga && <span className="font-bold text-sucesso">Pago</span>}
                              </span>
                              <span className="block truncate font-semibold">{s.cliente_nome}</span>
                            </Link>
                          </li>
                        );
                      })}
                      {resto > 0 && (
                        <li className="px-1.5 text-sm font-semibold text-suave">
                          + {resto === 1 ? "1 outra" : `${resto} outras`}
                        </li>
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* ---------- o dia escolhido ---------- */}
      <MostrarDia dia={selecionado}>
        <section aria-labelledby="dia-escolhido" className="rounded-card border border-borda bg-superficie p-4 sm:p-5">
          <h2 id="dia-escolhido" className="titulo-app text-2xl">
            {maiuscula(longo(selecionado))}
          </h2>
          <p className="mt-1 text-suave">
            {selecionado === hoje ? "Hoje. " : ""}
            {doDia.length ? sessoes(doDia.length) : "Nenhuma sessão marcada neste dia."}
          </p>

          {doDia.length > 0 && (
            <ul className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {doDia.map((s) => {
                const cor = corDaSessao(s);
                const paga = sessaoPaga(s);
                const apagada = s.status === "cancelado" || s.status === "faltou";
                return (
                  <li key={s.id}>
                    <Link
                      href={`/painel/agenda/${s.id}`}
                      className={`block rounded-[4px] border-l-4 px-3 py-2.5 hover:brightness-125 ${apagada ? "opacity-60" : ""}`}
                      style={{ borderLeftColor: cor, background: `color-mix(in oklab, ${cor} 16%, var(--ink-superficie))` }}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-semibold tabular-nums">
                          {formatarHora(s.inicio)}–{formatarHora(s.fim)}
                        </span>
                        <span className={`min-w-0 flex-1 text-[1.0625rem] font-semibold ${apagada ? "line-through" : ""}`}>
                          {s.cliente_nome}
                        </span>
                        {paga && <SeloPago />}
                      </span>
                      {s.status && (
                        <span className="mt-1 flex items-center gap-2 text-suave">
                          <span className={`size-2.5 shrink-0 rounded-full ${COR_STATUS[s.status]}`} aria-hidden="true" />
                          {ROTULO_STATUS[s.status]}
                          {s.servico_nome ? `, ${s.servico_nome}` : ""}
                        </span>
                      )}
                      {s.profissional_nome && <span className="mt-0.5 block text-sm text-fraco">Com {s.profissional_nome}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link href={`/painel/agenda/nova?data=${selecionado}`} className="btn-secondary w-full sm:w-auto">
              <Plus className="size-5" /> Marcar sessão neste dia
            </Link>
            <Link href={linkSemana} className="btn-ghost w-full sm:w-auto">
              Ver a semana em horários
            </Link>
          </div>
        </section>
      </MostrarDia>
    </div>
  );
}
