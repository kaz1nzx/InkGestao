import type { Enums } from "@/lib/database.types";

const TZ = "America/Sao_Paulo";
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, ...o });

const dataHora = fmt({ weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const dataCurta = fmt({ day: "2-digit", month: "2-digit", year: "numeric" });
const hora = fmt({ hour: "2-digit", minute: "2-digit" });
const diaMes = fmt({ day: "2-digit", month: "short" });
const diaLongo = fmt({ weekday: "long", day: "numeric", month: "long" });
const mesAno = fmt({ month: "long", year: "numeric" });

export const formatarMoeda = (v: number | null | undefined) => moeda.format(Number(v ?? 0));
export const formatarDataHora = (iso: string | null) => (iso ? dataHora.format(new Date(iso)) : "—");
export const formatarHora = (iso: string | null) => (iso ? hora.format(new Date(iso)) : "—");
export const formatarDiaMes = (iso: string | null) => (iso ? diaMes.format(new Date(iso)) : "—");
export const formatarDiaLongo = (iso: string) => diaLongo.format(new Date(iso));
/** Para colunas date (YYYY-MM-DD): fixa meio-dia para não "voltar" um dia por causa do fuso. */
export const formatarData = (d: string | null) =>
  d ? dataCurta.format(new Date(d.length === 10 ? `${d}T12:00:00Z` : d)) : "—";
export const formatarMesAno = (d: string) => {
  const s = mesAno.format(new Date(`${d.slice(0, 7)}-15T12:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/**
 * Número digitado por brasileiro: "1.500", "1.500,00", "1500,5", "1500.50" e "R$ 80".
 * Ponto seguido de grupos de 3 dígitos é milhar ("1.500" é mil e quinhentos, não um e meio).
 * Devolve NaN quando não é um número.
 */
export function lerNumero(digitado: string): number {
  const s = digitado.replace(/R\$|\s/g, "");
  if (!s) return NaN;
  if (s.includes(",")) return Number(s.replace(/\./g, "").replace(",", "."));
  return Number(/^-?\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s);
}

/**
 * Telefone no formato brasileiro: (15) 99999-9999 para celular, (15) 3333-4444 para fixo.
 * Funciona com o número pela metade (enquanto a pessoa digita) e tira o +55 de quem colar com DDI.
 */
export function formatarTelefone(valor: string): string {
  let d = valor.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  if (d.length <= 10) return `(${ddd}) ${resto.slice(0, 4)}-${resto.slice(4)}`;
  return `(${ddd}) ${resto.slice(0, 5)}-${resto.slice(5)}`;
}

/** Número de telefone -> link do WhatsApp (assume Brasil quando não há DDI). */
export function linkWhatsApp(telefone: string | null, mensagem?: string) {
  if (!telefone) return null;
  let n = telefone.replace(/\D/g, "");
  if (!n) return null;
  if (n.length <= 11) n = `55${n}`;
  return `https://wa.me/${n}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
}

export const ROTULO_STATUS: Record<Enums<"status_agendamento">, string> = {
  agendado: "Aguardando sinal",
  confirmado: "Confirmada",
  concluido: "Concluída",
  cancelado: "Cancelada",
  faltou: "Faltou",
};

/** Cores do briefing: confirmado verde, aguardando sinal amarelo, faltou/cancelado vermelho, concluído branco. */
export const COR_STATUS: Record<Enums<"status_agendamento">, string> = {
  agendado: "bg-alerta",
  confirmado: "bg-sucesso",
  concluido: "bg-tinta",
  cancelado: "bg-erro",
  faltou: "bg-erro",
};

export const ROTULO_ORCAMENTO: Record<Enums<"status_orcamento">, string> = {
  novo: "Novo pedido",
  analise: "Em análise",
  enviado: "Orçamento enviado",
  aprovado: "Aprovado",
  agendado: "Agendado",
  concluido: "Concluído",
  perdido: "Perdido",
};

export const FORMAS_PAGAMENTO = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  cartao_debito: "Débito",
  cartao_credito: "Crédito",
  transferencia: "Transferência",
  outro: "Outro",
} as const;

export const CATEGORIAS_DESPESA = {
  material: "Material",
  aluguel: "Aluguel",
  contas: "Contas (luz, água, internet)",
  equipamento: "Equipamento",
  marketing: "Marketing",
  impostos: "Impostos e taxas",
  comissoes: "Comissões da equipe",
  outros: "Outros",
} as const;

export const CATEGORIAS_PRODUTO = {
  agulhas: "Agulhas e cartuchos",
  tintas: "Tintas",
  descartaveis: "Descartáveis (luvas, PVC, papel)",
  higiene: "Higiene e assepsia",
  pos_tattoo: "Pós-tattoo",
  venda: "Produtos para venda",
  outros: "Outros",
} as const;

export const ROTULO_PLANO: Record<Enums<"plano">, string> = {
  teste: "Teste grátis",
  mensal: "Pro mensal",
  semestral: "Pro semestral",
  anual: "Pro anual",
};
