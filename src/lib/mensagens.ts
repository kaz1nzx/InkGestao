import { formatarDataHora, formatarMoeda } from "@/lib/format";

// Modelos de mensagem do briefing. No MVP o envio é manual:
// o botão abre o WhatsApp com o texto pronto e a pessoa só confere e envia.

type Dados = {
  cliente: string;
  estudio: string;
  inicio: string | null;
  sinal?: number | null;
  saldo?: number | null;
};

const primeiroNome = (n: string) => n.trim().split(/\s+/)[0];

export function mensagensDaSessao(d: Dados) {
  const nome = primeiroNome(d.cliente);
  const quando = formatarDataHora(d.inicio);
  const lista = [
    {
      id: "confirmacao",
      rotulo: "Confirmação",
      texto: `Oi, ${nome}! Sua sessão no ${d.estudio} está marcada para ${quando}. Qualquer imprevisto, me avisa por aqui. Até lá!`,
    },
    {
      id: "lembrete",
      rotulo: "Lembrete",
      texto: `Oi, ${nome}! Passando para lembrar da sua sessão ${quando}. Venha alimentado(a), hidratado(a) e evite bebida alcoólica nas 24h antes. Te espero!`,
    },
    {
      id: "pos",
      rotulo: "Cuidados pós-tattoo",
      texto:
        `${nome}, obrigado pela sessão! Cuidados para os próximos dias:\n` +
        `• Lave com sabonete neutro e água corrente, 2 a 3 vezes ao dia\n` +
        `• Seque com papel toalha, sem esfregar\n` +
        `• Aplique uma camada fina da pomada indicada\n` +
        `• Não coce, não arranque casquinhas\n` +
        `• Evite sol, piscina e mar por 30 dias\n` +
        `Qualquer dúvida, é só chamar.`,
    },
  ];
  if (d.sinal && d.sinal > 0) {
    lista.splice(0, 0, {
      id: "sinal",
      rotulo: "Pedido de sinal",
      texto: `Oi, ${nome}! Para garantir seu horário ${quando}, o sinal é de ${formatarMoeda(d.sinal)}. Pode ser por Pix. Assim que cair, a sessão fica confirmada.`,
    });
  }
  if (d.saldo && d.saldo > 0) {
    lista.push({
      id: "saldo",
      rotulo: "Saldo em aberto",
      texto: `Oi, ${nome}! Ficou um saldo de ${formatarMoeda(d.saldo)} da sua sessão. Pode acertar por Pix quando puder. Obrigado!`,
    });
  }
  return lista;
}
