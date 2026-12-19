"use server";

import { redirect } from "next/navigation";
import { hojeSP, sessao, somarDias, type EstadoAcao } from "@/lib/app";
import { buscarCobranca, criarCliente, criarCobranca, cpfCnpjValido, ErroAsaas, pagamentoAutomaticoAtivo, valorDoPlano } from "@/lib/asaas";
import { formatarMoeda } from "@/lib/format";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import { clienteDeServico } from "@/lib/supabase/servico";

const JA_PAGA = ["CONFIRMED", "RECEIVED"];
/** Só aceita seguir para o endereço de pagamento do próprio Asaas. */
const URL_ASAAS = /^https:\/\/([\w-]+\.)?asaas\.com\//;

/** Guarda a cobrança no banco, cria no Asaas e devolve o endereço da página de pagamento. */
async function novaCobranca(banco: ReturnType<typeof clienteDeServico>, conta: string, plano: Ciclo, valor: number, cliente: string) {
  const id = crypto.randomUUID();
  const { error: erroInsert } = await banco.from("cobrancas").insert({ id, conta_id: conta, plano, valor });
  if (erroInsert) throw new Error(erroInsert.message);

  try {
    const naVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const site = (process.env.NEXT_PUBLIC_SITE_URL || (naVercel ? `https://${naVercel}` : "")).replace(/\/$/, "");
    const pagamento = await criarCobranca({
      cliente,
      valor,
      vencimento: somarDias(hojeSP(), 3),
      descricao: `inkgestao Plano Pro ${PLANO_PRO.ciclos[plano].rotulo.toLowerCase()} (${formatarMoeda(valor)})`,
      referencia: id,
      voltarPara: `${site}/painel/assinatura?pago=1`,
    });
    if (!URL_ASAAS.test(pagamento.invoiceUrl)) throw new Error("Endereço de pagamento inesperado.");
    // Sem este código guardado, a pessoa pagaria e o aviso do Asaas não acharia a conta para liberar.
    const { error } = await banco.from("cobrancas").update({ asaas_payment_id: pagamento.id }).eq("id", id);
    if (error) throw new Error(error.message);
    return pagamento.invoiceUrl;
  } catch (e) {
    await banco.from("cobrancas").delete().eq("id", id);
    throw e;
  }
}

/**
 * Última cobrança que a pessoa abriu para este mesmo plano e valor. Sem isso, cada clique em
 * "Ir para o pagamento" criava outro boleto no CPF dela, e dava para pagar duas vezes sem querer.
 */
async function cobrancaAnterior(banco: ReturnType<typeof clienteDeServico>, conta: string, plano: Ciclo, valor: number, cliente: string) {
  const { data } = await banco
    .from("cobrancas")
    .select("asaas_payment_id")
    .eq("conta_id", conta)
    .eq("plano", plano)
    .eq("valor", valor)
    .eq("status", "pendente")
    .not("asaas_payment_id", "is", null)
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data?.asaas_payment_id) return null;
  try {
    const p = await buscarCobranca(data.asaas_payment_id);
    if (p.deleted || p.customer !== cliente) return null;
    if (JA_PAGA.includes(p.status)) return p;
    return p.status === "PENDING" && p.dueDate >= hojeSP() && Number(p.value) === valor ? p : null;
  } catch {
    return null; // não deu para consultar: segue e cria uma nova
  }
}

/** Cria a cobrança no Asaas e leva a pessoa para a página de pagamento (Pix, cartão ou boleto). */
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
  let destino: string;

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
      const { error } = await banco.from("perfis").update({ asaas_customer_id: c.id }).eq("id", userId);
      if (error) console.error("[inkgestao asaas] guardar cliente:", error.message);
    }

    const anterior = await cobrancaAnterior(banco, userId, plano, valor, clienteAsaas);
    if (anterior && JA_PAGA.includes(anterior.status)) {
      // Já pagou e o aviso do Asaas ainda não chegou: libera agora em vez de cobrar de novo.
      const { error } = await banco.rpc("confirmar_cobranca", { p_asaas_id: anterior.id, p_valor: Number(anterior.value) });
      if (error) throw new Error(error.message);
      destino = "/painel/assinatura?pago=1";
    } else if (anterior && URL_ASAAS.test(anterior.invoiceUrl)) {
      destino = anterior.invoiceUrl;
    } else {
      destino = await novaCobranca(banco, userId, plano, valor, clienteAsaas);
    }
  } catch (e) {
    console.error("[inkgestao asaas] pagarPlano:", e instanceof Error ? e.message : e);
    // O Asaas explica o motivo em português (ex.: CPF inválido, telefone inválido); isso ajuda a pessoa a corrigir.
    const motivo = e instanceof ErroAsaas ? ` Motivo informado pelo Asaas: ${e.message}` : "";
    return { erro: `Não foi possível gerar o pagamento agora.${motivo} Tente de novo em instantes ou fale pelo WhatsApp.` };
  }

  redirect(destino);
}
