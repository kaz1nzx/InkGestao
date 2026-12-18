import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { partesSP } from "@/lib/app";
import { COR_STATUS, formatarHora, ROTULO_STATUS } from "@/lib/format";
import type { Enums } from "@/lib/database.types";

export type SessaoGrade = {
  id: string | null;
  inicio: string | null;
  fim: string | null;
  status: Enums<"status_agendamento"> | null;
  cliente_nome: string | null;
  servico_nome: string | null;
  profissional_nome: string | null;
  profissional_cor: string | null;
  sinal_quitado: boolean | null;
  valor_sinal: number | null;
  valor_total?: number | null;
  total_pago?: number | null;
};

/** Sessão quitada: o cliente já pagou o valor total (e ela não foi cancelada). */
export function sessaoPaga(s: SessaoGrade): boolean {
  const total = Number(s.valor_total ?? 0);
  return total > 0 && Number(s.total_pago ?? 0) >= total && s.status !== "cancelado" && s.status !== "faltou";
}

/** Cor de fundo/borda do bloco: verde quando pago, senão a cor do tatuador. */
export function corDaSessao(s: SessaoGrade): string {
  return sessaoPaga(s) ? "var(--ink-sucesso)" : (s.profissional_cor ?? "#f2f2f2");
}

type Props = {
  dias: string[]; // 7 datas YYYY-MM-DD, segunda a domingo
  hoje: string;
  agoraMin: number | null; // minutos desde 00:00 em São Paulo
  sessoes: SessaoGrade[];
};

const NOMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const ALTURA_HORA = 60; // px por hora na grade

type Bloco = SessaoGrade & { dia: string; ini: number; fimMin: number; faixa: number; faixas: number };

/** Posição de cada sessão: dia, minutos e faixa lateral quando há sobreposição. */
function montarBlocos(sessoes: SessaoGrade[]): Bloco[] {
  const porDia = new Map<string, Bloco[]>();
  for (const s of sessoes) {
    if (!s.inicio || !s.fim) continue;
    const a = partesSP(new Date(s.inicio));
    const b = partesSP(new Date(s.fim));
    const dia = `${a.year}-${a.month}-${a.day}`;
    const ini = Number(a.hour) * 60 + Number(a.minute);
    // sessão que passa da meia-noite termina no fim do dia na grade
    const fimMesmoDia = `${b.year}-${b.month}-${b.day}` === dia ? Number(b.hour) * 60 + Number(b.minute) : 24 * 60;
    const lista = porDia.get(dia) ?? [];
    lista.push({ ...s, dia, ini, fimMin: Math.max(fimMesmoDia, ini + 15), faixa: 0, faixas: 1 });
    porDia.set(dia, lista);
  }

  const todos: Bloco[] = [];
  for (const lista of porDia.values()) {
    lista.sort((x, y) => x.ini - y.ini || y.fimMin - x.fimMin);
    // agrupa sessões que se sobrepõem e distribui em faixas
    let grupo: Bloco[] = [];
    let fimGrupo = -1;
    const fechar = () => {
      const faixas: number[] = [];
      for (const b of grupo) {
        let f = faixas.findIndex((fim) => fim <= b.ini);
        if (f === -1) f = faixas.push(0) - 1;
        faixas[f] = b.fimMin;
        b.faixa = f;
      }
      for (const b of grupo) b.faixas = faixas.length;
      todos.push(...grupo);
      grupo = [];
    };
    for (const b of lista) {
      if (grupo.length && b.ini >= fimGrupo) fechar();
      grupo.push(b);
      fimGrupo = Math.max(fimGrupo, b.fimMin);
    }
    if (grupo.length) fechar();
  }
  return todos;
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** Etiqueta verde "Pago", sempre com o texto (a cor sozinha não basta). */
export function SeloPago() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-[4px] bg-sucesso px-2 py-0.5 text-sm font-bold text-preto">
      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      Pago
    </span>
  );
}

export function GradeSemana({ dias, hoje, agoraMin, sessoes }: Props) {
  const blocos = montarBlocos(sessoes);

  // janela visível: 9h às 21h, ampliada se houver sessão fora dela
  const h0 = Math.min(9, ...blocos.map((b) => Math.floor(b.ini / 60)));
  const h1 = Math.max(21, ...blocos.map((b) => Math.ceil(b.fimMin / 60)));
  const horas = Array.from({ length: h1 - h0 }, (_, i) => h0 + i);
  const topo = (min: number) => ((min - h0 * 60) / 60) * ALTURA_HORA;

  return (
    <>
      {/* ---------- computador: grade de horários ---------- */}
      <p className="mb-3 hidden text-suave lg:block">Para marcar, clique num horário vazio. Para ver ou mudar uma sessão, clique nela.</p>
      <div className="hidden overflow-hidden rounded-card border border-borda bg-superficie/60 lg:block">
        <div className="grid grid-cols-[4rem_repeat(7,minmax(0,1fr))] border-b border-borda">
          <div />
          {dias.map((d, i) => {
            const ehHoje = d === hoje;
            return (
              <div key={d} className="flex items-baseline justify-center gap-2 border-l border-borda py-3">
                <span className={`text-xs ${ehHoje ? "text-tinta-clara" : "text-fraco"}`}>
                  {NOMES[i]}
                </span>
                <span
                  className={`flex size-8 items-center justify-center rounded-full text-lg font-bold ${
 ehHoje ? "border-[1.5px] border-tinta text-texto" : "text-suave"
                  }`}
                >
                  {Number(d.slice(8))}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-[4rem_repeat(7,minmax(0,1fr))]">
          {/* coluna das horas */}
          <div>
            {horas.map((h) => (
              <div key={h} className="relative" style={{ height: ALTURA_HORA }}>
                <span className="absolute top-1.5 right-3 text-xs text-fraco tabular-nums">{doisDigitos(h)}:00</span>
              </div>
            ))}
          </div>

          {dias.map((d) => {
            const ehHoje = d === hoje;
            const doDia = blocos.filter((b) => b.dia === d);
            return (
              <div key={d} className={`relative border-l border-borda ${ehHoje ? "bg-tinta/[0.035]" : ""}`}>
                {/* cada hora é um atalho para marcar sessão naquele horário */}
                {horas.map((h) => (
                  <Link
                    key={h}
                    href={`/painel/agenda/nova?data=${d}&hora=${doisDigitos(h)}:00`}
                    aria-label={`Marcar sessão em ${d} às ${doisDigitos(h)}:00`}
                    className="group/hora flex items-start justify-end border-t border-borda/60 p-1.5 first:border-t-0 hover:bg-tinta/[0.08] focus-visible:bg-tinta/[0.08]"
                    style={{ height: ALTURA_HORA }}
                  >
                    <span className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-sm font-medium text-tinta-clara opacity-0 transition-opacity group-hover/hora:opacity-100 group-focus-visible/hora:opacity-100">
                      <Plus className="size-3.5" />
                      Marcar {doisDigitos(h)}:00
                    </span>
                  </Link>
                ))}

                {/* linha do agora */}
                {ehHoje && agoraMin !== null && agoraMin >= h0 * 60 && agoraMin <= h1 * 60 && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-20" style={{ top: topo(agoraMin) }}>
                    <div className="relative h-[2px] bg-tinta-clara">
                      <span className="absolute -top-[4px] -left-[5px] size-2.5 rounded-full bg-tinta-clara shadow-[0_0_0_4px_rgb(255_255_255/0.2)]" />
                    </div>
                  </div>
                )}

                {doDia.map((b) => {
                  const cor = corDaSessao(b);
                  const paga = sessaoPaga(b);
                  const apagada = b.status === "cancelado" || b.status === "faltou";
                  const altura = Math.max(topo(b.fimMin) - topo(b.ini) - 3, 26);
                  const curta = altura < 52;
                  return (
                    <Link
                      key={b.id}
                      href={`/painel/agenda/${b.id}`}
                      className={`absolute z-10 overflow-hidden rounded-[4px] border-l-[3px] px-2 py-1 hover:z-30 hover:brightness-125 ${
 apagada ? "opacity-45" : ""
                      }`}
                      style={{
                        top: topo(b.ini) + 1,
                        height: altura,
                        left: `calc(${(b.faixa / b.faixas) * 100}% + 3px)`,
                        width: `calc(${100 / b.faixas}% - 6px)`,
                        borderLeftColor: cor,
                        background: `color-mix(in oklab, ${cor} 22%, var(--ink-superficie))`,
                      }}
                    >
                      <p className={`truncate text-sm leading-tight font-semibold ${apagada ? "line-through" : ""}`}>
                        {curta && <span className="mr-1 text-xs font-normal text-suave">{formatarHora(b.inicio)}</span>}
                        {paga && <span className="mr-1 font-bold text-sucesso">Pago</span>}
                        {b.cliente_nome}
                      </p>
                      {!curta && (
                        <>
                          <p className="mt-0.5 truncate text-xs text-suave tabular-nums">
                            {formatarHora(b.inicio)}–{formatarHora(b.fim)}
                          </p>
                          {b.servico_nome && altura > 70 && <p className="truncate text-sm text-suave">{b.servico_nome}</p>}
                          {b.status && altura > 90 && (
                            <p className="mt-1 flex items-center gap-1.5 overflow-hidden text-xs whitespace-nowrap text-suave">
                              <span className={`size-1.5 rounded-full ${COR_STATUS[b.status]}`} />
                              {ROTULO_STATUS[b.status]}
                            </p>
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------- celular: lista por dia ---------- */}
      <p className="mb-3 text-suave lg:hidden">Toque numa sessão para ver os detalhes.</p>
      <ol className="space-y-3 lg:hidden">
        {dias.map((d, i) => {
          const ehHoje = d === hoje;
          const doDia = blocos.filter((b) => b.dia === d).sort((x, y) => x.ini - y.ini);
          return (
            <li
              key={d}
              className={`flex gap-3 rounded-card border p-3.5 ${ehHoje ? "border-tinta/50 bg-tinta/[0.07]" : "border-borda bg-superficie/60"}`}
            >
              <div className="w-12 shrink-0 pt-0.5 text-center">
                <p className={`${ehHoje ? "font-semibold text-tinta-clara" : "text-suave"}`}>{NOMES[i]}</p>
                <p className="text-[1.75rem] leading-none font-bold">{Number(d.slice(8))}</p>
                {ehHoje && <p className="mt-1 text-sm font-semibold">hoje</p>}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                {doDia.map((b) => {
                  const cor = corDaSessao(b);
                  const paga = sessaoPaga(b);
                  return (
                    <Link
                      key={b.id}
                      href={`/painel/agenda/${b.id}`}
                      className={`block rounded-[4px] border-l-4 px-3 py-2.5 ${b.status ==="cancelado" || b.status === "faltou" ? "opacity-50" : ""}`}
                      style={{ borderLeftColor: cor, background: `color-mix(in oklab, ${cor} 16%, var(--ink-superficie))` }}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-semibold tabular-nums">{formatarHora(b.inicio)}</span>
                        <span className="min-w-0 flex-1 text-[1.0625rem] font-semibold">{b.cliente_nome}</span>
                        {paga && <SeloPago />}
                      </span>
                      {b.status && (
                        <span className="mt-1 flex items-center gap-2 text-suave">
                          <span className={`size-2.5 shrink-0 rounded-full ${COR_STATUS[b.status]}`} aria-hidden="true" />
                          {ROTULO_STATUS[b.status]}
                          {b.servico_nome ? `, ${b.servico_nome}` : ""}
                        </span>
                      )}
                    </Link>
                  );
                })}
                <Link
                  href={`/painel/agenda/nova?data=${d}`}
                  className="flex min-h-11 items-center gap-2 rounded-[4px] border border-dashed border-borda px-3 font-medium text-suave hover:border-tinta hover:text-texto"
                >
                  <Plus className="size-4" />
                  {doDia.length ? "Marcar outra sessão" : "Dia livre. Marcar sessão"}
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
