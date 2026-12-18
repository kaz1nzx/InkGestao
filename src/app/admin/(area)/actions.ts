"use server";

import { revalidatePath } from "next/cache";
import { admin } from "@/lib/admin";
import { formatarData } from "@/lib/format";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import type { EstadoAcao } from "@/lib/app";

const CICLOS: Ciclo[] = ["mensal", "semestral", "anual"];

/** As funções admin_* do banco já devolvem mensagens em português; o admin vê o motivo real. */
function falhou(e: { message: string }): EstadoAcao {
  console.error("[inkgestao admin]", e.message);
  if (e.message.includes("permission denied") || e.message.includes("Somente o administrador")) {
    return { erro: "Sua sessão de administrador expirou. Entre de novo." };
  }
  return { erro: e.message || "Não foi possível concluir. Tente de novo." };
}

function atualizar() {
  revalidatePath("/admin");
  revalidatePath("/admin/financeiro");
}

function lerValor(fd: FormData): number | null {
  const bruto = String(fd.get("valor") ?? "").trim();
  if (!bruto) return null;
  const n = Number(bruto.includes(",") ? bruto.replace(/\./g, "").replace(",", ".") : bruto);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

/** Coloca (ou renova) um plano pago. Sem valor no formulário, usa o preço da tabela. */
export async function darPlano(conta: string, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const plano = String(fd.get("plano") ?? "") as Ciclo;
  if (!CICLOS.includes(plano)) return { erro: "Escolha o plano." };
  const informado = lerValor(fd);
  if (Number.isNaN(informado)) return { erro: "Valor inválido. Use, por exemplo, 79,90." };
  const valor = informado ?? PLANO_PRO.ciclos[plano].total;

  const { supabase } = await admin();
  const { data, error } = await supabase.rpc("admin_dar_plano", { p_conta: conta, p_plano: plano, p_valor: valor });
  if (error) return falhou(error);
  atualizar();
  return { ok: `Plano ${PLANO_PRO.ciclos[plano].rotulo.toLowerCase()} colocado. Vale até ${formatarData(data)}.` };
}

export async function darDiasTeste(conta: string, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const dias = Number(fd.get("dias"));
  if (!Number.isInteger(dias) || dias < 1 || dias > 90) return { erro: "Escolha de 1 a 90 dias." };
  const { supabase } = await admin();
  const { data, error } = await supabase.rpc("admin_dar_dias_teste", { p_conta: conta, p_dias: dias });
  if (error) return falhou(error);
  atualizar();
  return { ok: `Teste estendido até ${formatarData(data)}.` };
}

export async function cancelarPlano(conta: string, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const devolver = fd.get("devolver") === "sim";
  const { supabase } = await admin();
  const { error } = await supabase.rpc("admin_cancelar", { p_conta: conta, p_devolver: devolver });
  if (error) return falhou(error);
  atualizar();
  return {
    ok: devolver
      ? "Assinatura cancelada e marcada como devolvida. O valor saiu do seu financeiro."
      : "Assinatura cancelada. A conta perdeu o acesso agora.",
  };
}
