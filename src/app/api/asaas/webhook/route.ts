import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { clienteDeServico } from "@/lib/supabase/servico";

// Aviso de pagamento do Asaas. Configure em Integrações > Webhooks, com o mesmo token de ASAAS_WEBHOOK_TOKEN.
// O Asaas manda o token no cabeçalho asaas-access-token e repete o aviso se não receber 200.

const PAGO = new Set(["PAYMENT_CONFIRMED", "PAYMENT_RECEIVED"]);
const DEVOLVIDO = new Set(["PAYMENT_REFUNDED"]);

function tokenConfere(recebido: string | null) {
  const esperado = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!esperado || !recebido) return false;
  const h = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(h(recebido), h(esperado));
}

export async function POST(request: Request) {
  if (!tokenConfere(request.headers.get("asaas-access-token"))) {
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }

  let aviso: { event?: string; payment?: { id?: string; value?: number } };
  try {
    aviso = await request.json();
  } catch {
    return NextResponse.json({ erro: "corpo inválido" }, { status: 400 });
  }

  const evento = aviso.event ?? "";
  const pagamento = aviso.payment;
  // Qualquer outro evento (criada, vencida...) só precisa de um 200 para o Asaas não repetir.
  if (!pagamento?.id || (!PAGO.has(evento) && !DEVOLVIDO.has(evento))) {
    return NextResponse.json({ recebido: true });
  }

  const banco = clienteDeServico();
  if (PAGO.has(evento)) {
    // O plano e o valor vêm da cobrança guardada no nosso banco, não do aviso.
    const { error } = await banco.rpc("confirmar_cobranca", { p_asaas_id: pagamento.id, p_valor: Number(pagamento.value ?? 0) });
    if (error) {
      console.error("[inkgestao asaas] confirmar_cobranca:", pagamento.id, error.message);
      return NextResponse.json({ erro: "falha ao liberar o plano" }, { status: 500 }); // o Asaas tenta de novo
    }
  } else {
    const { error } = await banco.rpc("estornar_cobranca", { p_asaas_id: pagamento.id });
    if (error) {
      console.error("[inkgestao asaas] estornar_cobranca:", pagamento.id, error.message);
      return NextResponse.json({ erro: "falha ao registrar a devolução" }, { status: 500 });
    }
  }
  return NextResponse.json({ recebido: true });
}
