"use server";

import { redirect } from "next/navigation";
import { hojeSP, sessao, somarDias, type EstadoAcao } from "@/lib/app";
import { criarCliente, criarCobranca, cpfCnpjValido, ErroAsaas, pagamentoAutomaticoAtivo, valorDoPlano } from "@/lib/asaas";
import { formatarMoeda } from "@/lib/format";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import { clienteDeServico } from "@/lib/supabase/servico";

/** Cria a cobrança no Asaas e leva a pessoa para a página de pagamento (Pix ou cartão). */
export async function pagarPlano(plano: Ciclo, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  if (!pagamentoAutomaticoAtivo()) return { erro: "O pagamento pelo site ainda não está ligado. Use o WhatsApp." };
  const ciclo = PLANO_PRO.ciclos[plano];
  if (!ciclo) return { erro: "Plano inválido." };

  const { supabase, userId } = await sessao();
  const banco = clienteDeServico();
  const [{ data: perfil }, { data: claims }] = await Promise.all([
    supabase.from("perfis").select("nome, nome_estudio, telefone, asaas_customer_id").eq("id", userId).single(),
    supabase.auth.getClaims(),
  ]);
  const email = String(claims?.claims.email ?? "");
  if (!perfil || !email) return { erro: "Não foi possível ler os dados da sua conta. Entre de novo." };

  // O preço vem sempre da tabela do servidor, nunca do formulário.
  const { valor } = valorDoPlano(plano, ciclo.total);
  const cobranca = crypto.randomUUID();
  let urlPagamento: string;

  try {
    let clienteAsaas = perfil.asaas_customer_id;
    if (!clienteAsaas) {
      const cpfCnpj = String(fd.get("cpf_cnpj") ?? "").replace(/\D/g, "");
      if (!cpfCnpjValido(cpfCnpj)) return { erro: "CPF ou CNPJ inválido. Confira os números." };
      const c = await criarCliente({
        nome: perfil.nome_estudio || perfil.nome || email,
        email,
        cpfCnpj,
        telefone: perfil.telefone,
        referencia: userId,
      });
      clienteAsaas = c.id;
      await banco.from("perfis").update({ asaas_customer_id: c.id }).eq("id", userId);
    }

    const { error: erroInsert } = await banco.from("cobrancas").insert({ id: cobranca, conta_id: userId, plano, valor });
    if (erroInsert) throw new Error(erroInsert.message);

    try {
      const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
      const pagamento = await criarCobranca({
        cliente: clienteAsaas,
        valor,
        vencimento: somarDias(hojeSP(), 3),
        descricao: `inkgestao Plano Pro ${ciclo.rotulo.toLowerCase()} (${formatarMoeda(valor)})`,
        referencia: cobranca,
        voltarPara: `${site}/painel/assinatura?pago=1`,
      });
      // Só aceita seguir para o endereço de pagamento do próprio Asaas.
      if (!/^https:\/\/([\w-]+\.)?asaas\.com\//.test(pagamento.invoiceUrl)) throw new Error("Endereço de pagamento inesperado.");
      await banco.from("cobrancas").update({ asaas_payment_id: pagamento.id }).eq("id", cobranca);
      urlPagamento = pagamento.invoiceUrl;
    } catch (e) {
      await banco.from("cobrancas").delete().eq("id", cobranca);
      throw e;
    }
  } catch (e) {
    console.error("[inkgestao asaas] pagarPlano:", e instanceof Error ? e.message : e);
    // O Asaas explica o motivo em português (ex.: CPF inválido, telefone inválido); isso ajuda a pessoa a corrigir.
    const motivo = e instanceof ErroAsaas ? ` Motivo informado pelo Asaas: ${e.message}` : "";
    return { erro: `Não foi possível gerar o pagamento agora.${motivo} Tente de novo em instantes ou fale pelo WhatsApp.` };
  }

  redirect(urlPagamento);
}
