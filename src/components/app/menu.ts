import {
  CalendarDays,
  ClipboardSignature,
  CreditCard,
  FileText,
  LayoutDashboard,
  LineChart,
  Package,
  Percent,
  Settings,
  Tags,
  Users,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";

// Fora do módulo "use client" para que páginas de servidor (ex.: /painel/mais) leiam os mesmos itens.
export type ItemNav = { rotulo: string; href: string; icone: LucideIcon; descricao?: string };

export type GrupoNav = {
  titulo: string;
  /** Frase curta que explica o grupo (aparece na tela Menu do celular). */
  descricao: string;
  itens: ItemNav[];
  /** Grupo que é um caminho: os itens levam número (1, 2, 3...) na ordem em que se faz. */
  passos?: boolean;
};

export const MENU_INICIO: ItemNav = {
  rotulo: "Início",
  href: "/painel",
  icone: LayoutDashboard,
  descricao: "Resumo do dia e o que precisa de atenção",
};

// O menu segue o caminho do trabalho no estúdio:
// o cliente chega, pede um valor, marca a sessão e assina a ficha no dia.
// Depois vem o dinheiro. Os cadastros do estúdio (feitos uma vez) ficam por último.
export const MENU_GRUPOS: GrupoNav[] = [
  {
    titulo: "Atendimento, passo a passo",
    descricao: "O caminho de cada cliente, do primeiro contato até o dia da tatuagem.",
    passos: true,
    itens: [
      { rotulo: "Clientes", href: "/painel/clientes", icone: Users, descricao: "Cadastre quem entrou em contato: nome e WhatsApp" },
      { rotulo: "Orçamentos", href: "/painel/orcamentos", icone: FileText, descricao: "Anote a ideia e o valor combinado com o cliente" },
      { rotulo: "Agenda", href: "/painel/agenda", icone: CalendarDays, descricao: "Marque a sessão, receba o sinal e o pagamento" },
      { rotulo: "Anamnese e termos", href: "/painel/anamnese", icone: ClipboardSignature, descricao: "No dia, o cliente responde a ficha e assina na tela" },
    ],
  },
  {
    titulo: "Dinheiro",
    descricao: "O que entrou, o que saiu e quanto pagar a quem trabalha com você.",
    itens: [
      { rotulo: "Financeiro", href: "/painel/financeiro", icone: Wallet, descricao: "Dinheiro que entrou e despesas do estúdio" },
      { rotulo: "Comissões", href: "/painel/comissoes", icone: Percent, descricao: "Quanto pagar a cada tatuador no mês" },
      { rotulo: "Relatórios", href: "/painel/relatorios", icone: LineChart, descricao: "Como o estúdio foi no mês e no ano" },
    ],
  },
  {
    titulo: "Cadastros do estúdio",
    descricao: "Arrume uma vez no começo e mexa só quando algo mudar.",
    itens: [
      { rotulo: "Serviços", href: "/painel/servicos", icone: Tags, descricao: "Tipos de trabalho, com preço e duração" },
      { rotulo: "Equipe", href: "/painel/equipe", icone: UsersRound, descricao: "Tatuadores do estúdio e a comissão de cada um" },
      { rotulo: "Estoque", href: "/painel/estoque", icone: Package, descricao: "Materiais e aviso quando algo está acabando" },
    ],
  },
];

/** Todas as áreas numa lista só, na ordem do menu. */
export const MENU_PRINCIPAL: ItemNav[] = [MENU_INICIO, ...MENU_GRUPOS.flatMap((g) => g.itens)];

/** Item do menu pelo endereço (a barra do celular escolhe assim, não pela posição na lista). */
export function itemMenu(href: string): ItemNav {
  const i = MENU_PRINCIPAL.find((x) => x.href === href);
  if (!i) throw new Error(`Item de menu inexistente: ${href}`);
  return i;
}

export const MENU_CONTA: ItemNav[] = [
  { rotulo: "Configurações", href: "/painel/configuracoes", icone: Settings, descricao: "Nome do estúdio, telefone e seus dados" },
  { rotulo: "Minha assinatura", href: "/painel/assinatura", icone: CreditCard, descricao: "Seu plano, pagamento e validade" },
];
