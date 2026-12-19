import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { avisoDeVencimento, carteiro } from "@/lib/email";
import { enderecoDoSite } from "@/lib/site";
import { clienteDeServico } from "@/lib/supabase/servico";

// Aviso de plano vencendo. A Vercel chama uma vez por dia (vercel.json), perto das 9h de Brasília,
// e manda CRON_SECRET no cabeçalho. Quem não foi avisado num dia entra na lista do dia seguinte.

function autorizado(cabecalho: string | null) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || !cabecalho) return false;
  const h = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(h(cabecalho), h(`Bearer ${segredo}`));
}

export async function GET(request: Request) {
  if (!autorizado(request.headers.get("authorization"))) {
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }
  const correio = carteiro();
  const site = enderecoDoSite();
  if (!correio || !site) {
    console.error("[inkgestao avisos] faltam GMAIL_USUARIO, GMAIL_SENHA_APP ou NEXT_PUBLIC_SITE_URL.");
    return NextResponse.json({ erro: "envio de e-mail não configurado" }, { status: 503 });
  }

  const banco = clienteDeServico();
  const { data: contas, error } = await banco.rpc("avisos_vencimento_pendentes");
  if (error) {
    console.error("[inkgestao avisos] lista:", error.message);
    return NextResponse.json({ erro: "falha ao buscar as contas" }, { status: 500 });
  }

  let enviados = 0;
  let falhas = 0;
  // Um por vez: o Gmail recusa muitas conexões ao mesmo tempo.
  for (const c of contas) {
    const reserva = { p_conta: c.conta_id, p_valido_ate: c.valido_ate };
    const { data: minha, error: erroReserva } = await banco.rpc("marcar_aviso_vencimento", { ...reserva, p_enviado: true });
    if (erroReserva) {
      console.error("[inkgestao avisos] reserva:", c.conta_id, erroReserva.message);
      falhas++;
      continue;
    }
    if (!minha) continue;
    try {
      await correio.enviar(c.email, avisoDeVencimento({ ...c, site }));
      enviados++;
    } catch (e) {
      console.error("[inkgestao avisos] envio:", c.conta_id, e instanceof Error ? e.message : e);
      falhas++;
      await banco.rpc("marcar_aviso_vencimento", { ...reserva, p_enviado: false });
    }
  }
  return NextResponse.json({ enviados, falhas }, { status: falhas ? 500 : 200 });
}
