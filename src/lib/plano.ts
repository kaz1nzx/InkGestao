// Fonte única dos preços do Plano Pro (briefing: dados/planos.json).
// Qualquer mudança de preço acontece aqui.

export type Ciclo = "mensal" | "semestral" | "anual";

/** WhatsApp de vendas: os botões "Assinar Pro" levam para cá. A variável de ambiente, se existir, tem prioridade. */
export const WHATSAPP_VENDAS = process.env.NEXT_PUBLIC_WHATSAPP_SUPORTE || "(15) 99665-6570";

export const PLANO_PRO = {
  // O banco precisa do mesmo número: função handle_new_user, que cria a conta com o teste.
  testeGratisDias: 3,
  garantiaDias: 7,
  ciclos: {
    mensal: { rotulo: "Mensal", meses: 1, total: 79.9, equivalenteMensal: 79.9, economia: 0, desconto: 0 },
    semestral: { rotulo: "Semestral", meses: 6, total: 399, equivalenteMensal: 66.5, economia: 80.4, desconto: 17 },
    anual: { rotulo: "Anual", meses: 12, total: 699, equivalenteMensal: 58.25, economia: 259.8, desconto: 27 },
  } satisfies Record<Ciclo, unknown>,
  // Só o que já existe no sistema. Função nova entra aqui quando estiver no ar.
  recursos: [
    "Tatuadores, clientes e sessões sem limite",
    "Agenda em calendário, por tatuador",
    "Sinal, pagamentos e saldo",
    "Orçamentos do pedido à sessão",
    "Anamnese com assinatura na tela",
    "Clientes com histórico",
    "Financeiro, DRE e exportação",
    "Comissões e acertos",
    "Estoque com alerta de mínimo",
    "Mensagens prontas de WhatsApp",
    "Relatórios",
    "Suporte prioritário",
  ],
} as const;
