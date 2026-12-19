import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { lerNumero } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

/** Sessão da pessoa logada. Redireciona para o login se não houver. */
export const sessao = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  return { supabase, userId: data.claims.sub as string };
});

/**
 * Sessão + plano ativo. Sem plano, as regras do banco escondem tudo,
 * então mandamos direto para a tela de assinatura.
 */
export const contexto = cache(async () => {
  const s = await sessao();
  const { data: ativo } = await s.supabase.rpc("plano_ativo");
  if (!ativo) redirect("/painel/assinatura");
  return s;
});

export type EstadoAcao = { erro?: string; ok?: string };

// ---------- leitura de formulários ----------

export function texto(fd: FormData, campo: string): string | null {
  const v = String(fd.get(campo) ?? "").trim();
  return v === "" ? null : v;
}

export function textoObrigatorio(fd: FormData, campo: string, rotulo: string): string {
  const v = texto(fd, campo);
  if (!v) throw new ErroCampo(`Preencha ${rotulo}.`);
  return v;
}

/** Aceita "1.234,56", "1.234", "1234,56" e "1234.56". */
export function numero(fd: FormData, campo: string, padrao = 0): number {
  const bruto = String(fd.get(campo) ?? "").trim();
  if (!bruto) return padrao;
  const n = lerNumero(bruto);
  if (!Number.isFinite(n)) throw new ErroCampo(`"${bruto}" não é um número válido. Use, por exemplo, 150 ou 150,50.`);
  return n;
}

export function marcado(fd: FormData, campo: string): boolean {
  return fd.get(campo) === "on" || fd.get(campo) === "true";
}

export class ErroCampo extends Error {}

/** Converte erros do Postgres/RLS em mensagens que o tatuador entende. */
export function mensagemErro(e: unknown): string {
  if (e instanceof ErroCampo) return e.message;
  const msg = typeof e === "object" && e && "message" in e ? String((e as { message: string }).message) : String(e);
  // O motivo real fica no terminal do servidor; a pessoa vê uma mensagem que diz o que fazer.
  console.error("[inkgestao] falha ao salvar:", msg);
  if (msg.includes("permission denied")) return "O banco recusou a gravação por falta de permissão. Avise o suporte.";
  if (msg.includes("row-level security")) return "Sem permissão para essa ação. Confira se o seu plano está ativo.";
  if (msg.includes("agendamentos_check1") || msg.includes("orcamentos_check")) return "O sinal não pode ser maior que o valor total.";
  if (msg.includes("agendamentos_check")) return "O horário de término precisa ser depois do início.";
  if (msg.includes("valor_sinal")) return "O sinal não pode ser maior que o valor total.";
  if (msg.includes("violates foreign key") && msg.includes("delete")) return "Não dá para apagar: existem registros ligados a este item.";
  if (msg.includes("violates foreign key")) return "Este item está ligado a outros registros e não pode ser removido.";
  if (msg.includes("check constraint")) return "Algum valor está fora do permitido. Confira os campos.";
  return "Não foi possível salvar. Tente de novo.";
}

/**
 * Lê todas as linhas de uma consulta. O banco entrega no máximo 1000 por vez e corta o resto sem avisar,
 * o que deixaria somas e listas incompletas em estúdio grande. A consulta precisa de uma ordem fixa.
 */
export async function buscarTudo<T>(
  pagina: (ini: number, fim: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const POR_VEZ = 1000;
  const tudo: T[] = [];
  for (let ini = 0; ; ini += POR_VEZ) {
    const { data, error } = await pagina(ini, ini + POR_VEZ - 1);
    if (error) throw new Error(error.message);
    tudo.push(...(data ?? []));
    if (!data || data.length < POR_VEZ) return tudo;
  }
}

// ---------- datas (o estúdio opera no horário de Brasília) ----------

const TZ = "America/Sao_Paulo";

/** Instante atual em ms. Só use depois de contexto()/sessao(), que já marcam a página como dinâmica. */
export function agoraMs(): number {
  return Date.now();
}

/** "2026-12-18T14:00" (input datetime-local) -> ISO em UTC. Brasil não tem horário de verão desde 2019. */
export function localParaISO(valor: string): string {
  return new Date(`${valor}:00-03:00`).toISOString();
}

/** Partes da data no fuso do estúdio. */
export function partesSP(d: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return p as Record<"year" | "month" | "day" | "hour" | "minute" | "weekday", string>;
}

/** ISO -> "YYYY-MM-DDTHH:mm" para preencher input datetime-local. */
export function isoParaLocal(iso: string): string {
  const p = partesSP(new Date(iso));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Data de hoje (YYYY-MM-DD) no fuso do estúdio. */
export function hojeSP(): string {
  const p = partesSP(new Date());
  return `${p.year}-${p.month}-${p.day}`;
}

/** Soma dias a uma data YYYY-MM-DD. */
export function somarDias(data: string, dias: number): string {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Início (00:00 de Brasília) de uma data YYYY-MM-DD, em ISO. */
export function inicioDoDiaISO(data: string): string {
  return new Date(`${data}T00:00:00-03:00`).toISOString();
}

/** "YYYY-MM" com mês de 01 a 12. Mês inválido no endereço (ex.: 2026-13) derrubava a página. */
export function mesValido(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
}

/** Primeiro e último dia do mês de uma data YYYY-MM-DD. */
export function limitesDoMes(data: string) {
  const [a, m] = data.split("-").map(Number);
  const primeiro = `${a}-${String(m).padStart(2, "0")}-01`;
  const ultimo = new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10);
  return { primeiro, ultimo };
}

/** Segunda-feira da semana de uma data YYYY-MM-DD. */
export function segundaDaSemana(data: string): string {
  const d = new Date(`${data}T12:00:00Z`);
  const dia = d.getUTCDay(); // 0 = domingo
  return somarDias(data, dia === 0 ? -6 : 1 - dia);
}
