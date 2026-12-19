import "server-only";
import nodemailer from "nodemailer";
import { formatarData, ROTULO_PLANO } from "@/lib/format";
import type { Enums } from "@/lib/database.types";

/** Envio pelo Gmail. Devolve null se as variáveis GMAIL_USUARIO e GMAIL_SENHA_APP não existirem. */
export function carteiro() {
  const usuario = process.env.GMAIL_USUARIO?.trim();
  // O Google mostra a senha de app em grupos de 4 letras; os espaços não fazem parte dela.
  const senha = process.env.GMAIL_SENHA_APP?.replace(/\s/g, "");
  if (!usuario || !senha) return null;
  const transporte = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: usuario, pass: senha },
    connectionTimeout: 15_000,
    socketTimeout: 20_000,
  });
  return {
    enviar: (para: string, m: Mensagem) =>
      transporte.sendMail({ from: { name: "InkGestão", address: usuario }, to: { name: "", address: para }, ...m }),
  };
}

type Mensagem = { subject: string; text: string; html: string };

const escapar = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** E-mail "seu plano vence em X dias". */
export function avisoDeVencimento(d: {
  nome: string | null;
  plano: Enums<"plano">;
  valido_ate: string;
  dias: number;
  site: string;
}): Mensagem {
  const nome = d.nome?.trim().split(/\s+/)[0];
  const oi = nome ? `Oi, ${nome}!` : "Oi!";
  const quando = d.dias <= 0 ? "hoje" : d.dias === 1 ? "amanhã" : `em ${d.dias} dias`;
  const teste = d.plano === "teste";
  const data = formatarData(d.valido_ate);
  const link = `${d.site}/painel/assinatura`;

  const subject = teste ? `Seu teste grátis do InkGestão termina ${quando}` : `Seu plano do InkGestão vence ${quando}`;
  const linhas = teste
    ? [
        `Seu teste grátis termina ${quando}, dia ${data}.`,
        "Para continuar usando a agenda, as fichas e o financeiro, escolha um plano. Dá para pagar por Pix, cartão ou boleto.",
        "Se não quiser continuar, não precisa fazer nada. Nada será cobrado.",
      ]
    : [
        `Seu plano ${ROTULO_PLANO[d.plano].toLowerCase()} vence ${quando}, dia ${data}.`,
        "A renovação não é automática. Se você renovar antes, os dias que faltam são somados ao novo período. No boleto, pague com antecedência: ele pode levar alguns dias para cair.",
        "Se o plano vencer, seus dados continuam guardados e voltam a aparecer quando você renovar.",
      ];
  const botao = teste ? "Escolher um plano" : "Renovar meu plano";

  return {
    subject,
    text: [oi, ...linhas, `${botao}: ${link}`, "InkGestão"].join("\n\n"),
    html:
      `<div style="font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.6;color:#111;max-width:560px">` +
      [oi, ...linhas].map((l) => `<p style="margin:0 0 16px">${escapar(l)}</p>`).join("") +
      `<p style="margin:24px 0"><a href="${escapar(link)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:4px">${botao}</a></p>` +
      `<p style="margin:0;color:#555">InkGestão</p></div>`,
  };
}
