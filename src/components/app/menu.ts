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

export const MENU_PRINCIPAL: ItemNav[] = [
  { rotulo: "Início", href: "/painel", icone: LayoutDashboard, descricao: "Resumo do dia e o que precisa de atenção" },
  { rotulo: "Agenda", href: "/painel/agenda", icone: CalendarDays, descricao: "Sessões marcadas e horários livres" },
  { rotulo: "Clientes", href: "/painel/clientes", icone: Users, descricao: "Cadastro, contato e histórico de cada cliente" },
  { rotulo: "Orçamentos", href: "/painel/orcamentos", icone: FileText, descricao: "Pedidos de tatuagem e valores combinados" },
  { rotulo: "Anamnese e termos", href: "/painel/anamnese", icone: ClipboardSignature, descricao: "Ficha de saúde e termo assinados pelo cliente" },
  { rotulo: "Financeiro", href: "/painel/financeiro", icone: Wallet, descricao: "Dinheiro que entrou e despesas do estúdio" },
  { rotulo: "Comissões", href: "/painel/comissoes", icone: Percent, descricao: "Quanto pagar a cada tatuador no mês" },
  { rotulo: "Estoque", href: "/painel/estoque", icone: Package, descricao: "Materiais e aviso quando algo está acabando" },
  { rotulo: "Serviços", href: "/painel/servicos", icone: Tags, descricao: "Tipos de trabalho, com preço e duração" },
  { rotulo: "Equipe", href: "/painel/equipe", icone: UsersRound, descricao: "Tatuadores do estúdio e a comissão de cada um" },
  { rotulo: "Relatórios", href: "/painel/relatorios", icone: LineChart, descricao: "Como o estúdio foi no mês e no ano" },
];

export const MENU_CONTA: ItemNav[] = [
  { rotulo: "Configurações", href: "/painel/configuracoes", icone: Settings, descricao: "Nome do estúdio, telefone e seus dados" },
  { rotulo: "Minha assinatura", href: "/painel/assinatura", icone: CreditCard, descricao: "Seu plano, pagamento e validade" },
];
