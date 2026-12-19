import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { SiteHeader } from "@/components/site/site-header";
import { Ficha } from "@/components/site/ficha";
import { Pricing } from "@/components/site/pricing";
import { PLANO_PRO } from "@/lib/plano";

export const metadata: Metadata = {
  title: "inkgestao | Gestão para estúdios de tatuagem",
  description: `Orçamento, sinal, anamnese, sessão, comissão e o caixa do mês do seu estúdio de tatuagem. Teste grátis por ${PLANO_PRO.testeGratisDias} dias, sem cartão.`,
};

// Um dia no estúdio: cada hora é uma parte do sistema.
const DIA = [
  {
    hora: "09:10",
    titulo: "Chega um pedido pelo Instagram.",
    texto: "Ideia, local do corpo, tamanho e estilo viram um orçamento, em vez de ficarem perdidos na conversa.",
    modulo: "Orçamentos",
  },
  {
    hora: "10:30",
    titulo: "O orçamento é aprovado.",
    texto: "Com um toque ele vira sessão na agenda, já com valor e sinal. Se o horário bate com outra sessão do tatuador, você fica sabendo na hora.",
    modulo: "Agenda",
  },
  {
    hora: "11:05",
    titulo: "O sinal cai no Pix.",
    texto: "Você registra o pagamento e a sessão passa para confirmada. O saldo que falta fica escrito na ficha.",
    modulo: "Agenda, na ficha da sessão",
  },
  {
    hora: "13:50",
    titulo: "A cliente chega.",
    texto: "Ficha de saúde e termo respondidos e assinados com o dedo, na tela. Se alguma resposta pede cuidado, o aviso aparece antes da agulha.",
    modulo: "Anamnese e termos",
  },
  {
    hora: "17:20",
    titulo: "Sessão concluída.",
    texto: "Saldo recebido, forma de pagamento anotada e comissão do tatuador calculada. A mensagem de cuidados sai pronta para o WhatsApp.",
    modulo: "Financeiro e comissões",
  },
  {
    hora: "21:00",
    titulo: "O estúdio fecha.",
    texto: "O painel mostra quanto entrou, quem ainda deve, que conta vence e quanto falta para a meta do mês. Sem abrir planilha.",
    modulo: "Início",
  },
];

const INDICE = [
  ["Agenda", "Semana por tatuador, encaixe e aviso de conflito"],
  ["Sessões", "Valor, sinal, pagamentos parciais e saldo"],
  ["Orçamentos", "Do pedido ao agendamento, em cinco etapas"],
  ["Anamnese", "Treze perguntas, termo e assinatura na tela"],
  ["Clientes", "Histórico, gasto total e aniversariantes"],
  ["WhatsApp", "Sinal, confirmação, lembrete e cuidados"],
  ["Financeiro", "Despesas, contas a pagar e DRE simples"],
  ["Comissões", "Percentual por tatuador e acertos do mês"],
  ["Estoque", "Entrada, saída e alerta de mínimo"],
  ["Equipe", "Cada tatuador com cor e comissão"],
  ["Relatórios", "Faturamento, serviços, clientes que sumiram"],
  ["Exportação", "Planilha do mês pronta para o contador"],
];

const FAQ = [
  {
    p: "Preciso de cartão para testar?",
    r: `Não. O teste dura ${PLANO_PRO.testeGratisDias} dias, com tudo liberado, e não pede dados de pagamento. Você só escolhe como pagar se decidir continuar.`,
  },
  {
    p: "Quais formas de pagamento são aceitas?",
    r: "Pix, cartão e boleto. No mensal você paga a cada mês, sem cobrança automática. Semestral e anual são pagos de uma vez.",
  },
  {
    p: "Posso cancelar quando quiser?",
    r: `Pode. Não tem fidelidade nem multa, e o acesso vai até o fim do período já pago. Na primeira compra, você tem ${PLANO_PRO.garantiaDias} dias de garantia com reembolso.`,
  },
  {
    p: "Tem limite de tatuadores, clientes ou sessões?",
    r: "Não. Existe um plano só, o Pro, e ele não tem limite de cadastro. Você escolhe apenas o ciclo de pagamento.",
  },
  {
    p: "Funciona no celular?",
    r: "Funciona. O sistema foi feito primeiro para a tela do celular, com menu embaixo e um botão para marcar sessão, cadastrar cliente, abrir orçamento ou lançar despesa de qualquer tela.",
  },
  {
    p: "Quem consegue ver os dados dos meus clientes?",
    r: "Só a sua conta. Cada estúdio enxerga apenas os próprios registros, e a ficha de saúde não pode ser alterada depois de assinada. Os detalhes estão na Política de privacidade, no fim desta página.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="overflow-x-clip">
        {/* Abertura: a ficha de sessão em stencil é o momento da página */}
        <section className="container-site grid items-center gap-14 pt-12 pb-24 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pb-32">
          <div>
            <h1 className="titulo text-[3.25rem] sm:text-7xl lg:text-[5.25rem]">
              Você tatua.
              <br />
              A gente anota
              <br />
              o resto.
            </h1>
            <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-suave">
              Orçamentos, agenda, sinais, ficha de saúde e o caixa do mês do seu estúdio de tatuagem, num lugar só. No
              celular e no computador.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/cadastro" className="btn-primary h-12 px-6">
                Começar teste grátis
              </Link>
              <a href="#dia" className="text-suave underline underline-offset-4 hover:text-texto">
                Ver como fica um dia de trabalho
              </a>
            </div>
            <p className="mt-4 text-sm text-fraco">{PLANO_PRO.testeGratisDias} dias com tudo liberado, sem cartão.</p>
          </div>

          <Ficha />
        </section>

        {/* Um dia no estúdio: os horários são uma sequência real */}
        <section id="dia" className="border-t border-borda bg-preto py-24 sm:py-32">
          <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="titulo text-5xl sm:text-6xl">Um dia no estúdio</h2>
              <p className="mt-5 max-w-sm leading-relaxed text-suave">
                Uma terça-feira comum, das 9 às 21. Cada momento do dia já tem onde ser anotado.
              </p>
            </div>

            <ol className="relative">
              <span aria-hidden="true" className="absolute top-2 bottom-2 left-[3.875rem] border-l-[1.5px] border-dashed border-tinta/60 sm:left-[5.125rem]" />
              {DIA.map((m) => (
                <li key={m.hora} className="relative grid grid-cols-[3rem_1fr] gap-x-7 pb-12 last:pb-0 sm:grid-cols-[4rem_1fr] sm:gap-x-9">
                  <time className="pt-1 text-right font-semibold text-tinta-clara">{m.hora}</time>
                  <span aria-hidden="true" className="absolute top-2.5 left-[3.53rem] size-[0.75rem] rounded-full border-2 border-tinta bg-preto sm:left-[4.78rem]" />
                  <div>
                    <h3 className="text-xl font-bold">{m.titulo}</h3>
                    <p className="mt-2 max-w-xl leading-relaxed text-suave">{m.texto}</p>
                    <p className="mt-2 text-suave">Fica em {m.modulo}.</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* O que tem dentro: não é sequência, então não tem número */}
        <section id="indice" className="container-site py-24 sm:py-32">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <h2 className="titulo text-5xl sm:text-6xl">O que tem dentro</h2>
            <p className="max-w-xl leading-relaxed text-suave lg:pt-3">
              Um cadastro só para tudo: o cliente que você marca na agenda é o mesmo da anamnese, do orçamento e do
              caixa.
            </p>
          </div>

          <dl className="mt-12 grid gap-x-14 sm:grid-cols-2 lg:grid-cols-3">
            {INDICE.map(([nome, desc]) => (
              <div key={nome} className="border-t border-borda py-5">
                <dt className="text-lg font-bold">{nome}</dt>
                <dd className="mt-1 text-suave">{desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Preço */}
        <section id="plano" className="border-t border-borda bg-preto py-24 sm:py-32">
          <div className="container-site">
            <h2 className="titulo max-w-3xl text-5xl sm:text-6xl">Um plano, com tudo liberado</h2>
            <p className="mt-5 mb-12 max-w-xl leading-relaxed text-suave">
              Não existe versão básica nem função trancada. Você só escolhe se prefere pagar por mês, por semestre ou por
              ano.
            </p>
            <Pricing />
          </div>
        </section>

        {/* Dúvidas */}
        <section id="faq" className="container-site grid gap-10 py-24 sm:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 className="titulo text-5xl sm:text-6xl">Dúvidas</h2>
          <dl className="border-t border-borda">
            {FAQ.map((f) => (
              <div key={f.p} className="border-b border-borda py-6">
                <dt className="text-xl font-semibold">{f.p}</dt>
                <dd className="mt-2 max-w-2xl text-lg leading-relaxed text-suave">{f.r}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Fechamento */}
        <section className="border-t border-borda">
          <div className="container-site py-24 sm:py-32">
            <p className="titulo max-w-4xl text-[3.25rem] sm:text-7xl lg:text-8xl">Larga o caderno. Fica com a agulha.</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/cadastro" className="btn-primary h-12 px-6">
                Começar teste grátis
              </Link>
              <p className="max-w-md text-suave">Cadastre o estúdio e marque a primeira sessão hoje. Se não servir, é só não continuar.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-borda">
        <div className="container-site flex flex-col gap-6 py-10 text-sm text-suave sm:flex-row sm:items-center sm:justify-between">
          <Logo altura={22} />
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#dia" className="hover:text-texto">
              Um dia no estúdio
            </a>
            <a href="#plano" className="hover:text-texto">
              Preço
            </a>
            <a href="#faq" className="hover:text-texto">
              Dúvidas
            </a>
            <Link href="/login" className="hover:text-texto">
              Entrar
            </Link>
            <Link href="/termos" className="hover:text-texto">
              Termos de uso
            </Link>
            <Link href="/privacidade" className="hover:text-texto">
              Privacidade
            </Link>
          </nav>
          <p>
            © <AnoAtual /> Duka Devs
          </p>
        </div>
      </footer>
    </>
  );
}

// Cacheado: o ano é calculado no build/revalidação, não a cada visita.
async function AnoAtual() {
  "use cache";
  return new Date().getFullYear();
}
