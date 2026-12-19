import "server-only";

// Pagamento automático pelo Asaas. Docs: https://docs.asaas.com
// A chave começa com $aact_hmlg_ (teste/sandbox) ou $aact_prod_ (valendo dinheiro de verdade).
// O ambiente é escolhido pela própria chave, então não dá para errar a configuração.

/** Só liga o pagamento automático quando as três chaves estão configuradas. */
export function pagamentoAutomaticoAtivo() {
  return Boolean(process.env.ASAAS_API_KEY && process.env.ASAAS_WEBHOOK_TOKEN && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Preço cobrado de verdade. Com ASAAS_VALOR_TESTE definido, o plano MENSAL passa a custar esse valor
 * (só para testar o pagamento sem gastar R$ 79,90). Nunca fica acima do preço normal.
 * Lembre de apagar a variável depois do teste.
 */
export function valorDoPlano(plano: string, precoNormal: number) {
  // aceita 5, 5.00 e 5,00 (e ignora "R$" e espaços)
  const teste = Number((process.env.ASAAS_VALOR_TESTE ?? "").replace(/[^\d.,]/g, "").replace(",", "."));
  const testando = plano === "mensal" && Number.isFinite(teste) && teste >= 1 && teste < precoNormal;
  return { valor: testando ? Math.round(teste * 100) / 100 : precoNormal, testando };
}

const BASE = () =>
  process.env.ASAAS_API_KEY?.startsWith("$aact_prod_") ? "https://api.asaas.com/v3" : "https://api-sandbox.asaas.com/v3";

export class ErroAsaas extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** Com corpo, cria (POST); sem corpo, só consulta (GET). */
async function chamar<T>(caminho: string, corpo?: Record<string, unknown>): Promise<T> {
  const r = await fetch(`${BASE()}${caminho}`, {
    method: corpo ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      access_token: process.env.ASAAS_API_KEY!,
      "User-Agent": "inkgestao",
    },
    body: corpo && JSON.stringify(corpo),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    const motivo = (json as { errors?: { description?: string }[] }).errors?.[0]?.description ?? `erro ${r.status}`;
    throw new ErroAsaas(motivo, r.status);
  }
  return json as T;
}

/** Celular brasileiro de verdade: DDD de 11 a 99, nove na frente e 11 dígitos. Senão o Asaas recusa o cliente. */
function celularValido(tel?: string | null) {
  let d = (tel ?? "").replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("55")) d = d.slice(2);
  if (!/^[1-9]\d9\d{8}$/.test(d) || /^(\d)\1+$/.test(d.slice(2))) return null;
  return d;
}

export async function criarCliente(d: { nome: string; email: string; cpfCnpj: string; telefone?: string | null; referencia: string }) {
  const base = { name: d.nome, email: d.email, cpfCnpj: d.cpfCnpj, externalReference: d.referencia, notificationDisabled: true };
  const celular = celularValido(d.telefone);
  if (celular) {
    try {
      return await chamar<{ id: string }>("/customers", { ...base, mobilePhone: celular });
    } catch (e) {
      // O telefone é opcional: se foi só ele que o Asaas recusou, cria o cliente sem ele.
      if (!(e instanceof ErroAsaas) || e.status !== 400 || !/celular|telefone/i.test(e.message)) throw e;
    }
  }
  return chamar<{ id: string }>("/customers", base);
}

export async function criarCobranca(d: {
  cliente: string;
  valor: number;
  vencimento: string;
  descricao: string;
  referencia: string;
  voltarPara?: string;
}) {
  const base = {
    customer: d.cliente,
    billingType: "UNDEFINED", // a pessoa escolhe Pix, cartão ou boleto na página do Asaas
    value: d.valor,
    dueDate: d.vencimento,
    description: d.descricao,
    externalReference: d.referencia,
  };
  type Cobranca = { id: string; invoiceUrl: string };
  if (d.voltarPara?.startsWith("https://")) {
    try {
      return await chamar<Cobranca>("/payments", { ...base, callback: { successUrl: d.voltarPara, autoRedirect: true } });
    } catch (e) {
      // O Asaas só aceita voltar para o domínio cadastrado na conta; sem isso, segue sem redirecionar.
      if (!(e instanceof ErroAsaas) || e.status !== 400) throw e;
    }
  }
  return chamar<Cobranca>("/payments", base);
}

/** Situação de uma cobrança que já existe no Asaas. */
export function buscarCobranca(id: string) {
  return chamar<{ id: string; status: string; value: number; dueDate: string; customer: string; invoiceUrl: string; deleted?: boolean }>(
    `/payments/${encodeURIComponent(id)}`,
  );
}

/** CPF (11 dígitos) ou CNPJ (14) com dígitos verificadores corretos. */
export function cpfCnpjValido(valor: string): boolean {
  const d = valor.replace(/\D/g, "");
  if (/^(\d)\1+$/.test(d)) return false;
  const digito = (base: string, pesos: number[]) => {
    const soma = [...base].reduce((t, n, i) => t + Number(n) * pesos[i], 0);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  if (d.length === 11) {
    const p1 = [10, 9, 8, 7, 6, 5, 4, 3, 2];
    const p2 = [11, ...p1];
    return digito(d.slice(0, 9), p1) === Number(d[9]) && digito(d.slice(0, 10), p2) === Number(d[10]);
  }
  if (d.length === 14) {
    const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const p2 = [6, ...p1];
    return digito(d.slice(0, 12), p1) === Number(d[12]) && digito(d.slice(0, 13), p2) === Number(d[13]);
  }
  return false;
}
