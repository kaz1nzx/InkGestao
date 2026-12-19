import type { Metadata } from "next";
import Link from "next/link";
import { Contato, Documento, type Secao } from "@/components/site/documento";
import { PLANO_PRO } from "@/lib/plano";

export const metadata: Metadata = {
  title: "Termos de uso | inkgestao",
  description: "As regras para usar o inkgestao: teste grátis, pagamento, cancelamento e responsabilidades.",
};

const SECOES: Secao[] = [
  {
    titulo: "O que é o inkgestao",
    corpo: (
      <>
        <p>
          O inkgestao é um sistema pela internet para estúdios de tatuagem organizarem clientes, orçamentos, agenda, fichas de saúde,
          pagamentos, comissões, estoque e relatórios.
        </p>
        <p>
          Ele ajuda a anotar e organizar. Não substitui contador, advogado nem profissional de saúde. Os avisos da ficha de saúde servem
          para chamar a sua atenção, e a decisão de tatuar ou não é sempre do profissional.
        </p>
      </>
    ),
  },
  {
    titulo: "Sua conta",
    corpo: (
      <ul>
        <li>Para criar uma conta você precisa ter 18 anos ou mais e informar dados verdadeiros.</li>
        <li>O e-mail precisa ser seu, porque é por ele que você confirma a conta e recupera a senha.</li>
        <li>Guarde bem a sua senha. O que for feito com ela conta como feito por você. Se desconfiar que alguém descobriu, troque a senha e avise a gente.</li>
      </ul>
    ),
  },
  {
    titulo: "Teste grátis",
    corpo: (
      <p>
        Conta nova tem {PLANO_PRO.testeGratisDias} dias de teste, com tudo liberado e sem cartão. Quando o teste termina, o acesso para e
        nada é cobrado. O teste vale uma vez por estúdio.
      </p>
    ),
  },
  {
    titulo: "Planos e pagamento",
    corpo: (
      <ul>
        <li>Os preços ficam na página inicial e em “Minha assinatura”. Você escolhe pagar por mês, por semestre ou por ano.</li>
        <li>O pagamento é feito na página do Asaas, por Pix, cartão ou boleto.</li>
        <li>
          <strong>A renovação não é automática.</strong> Nada é cobrado sem você pedir. Avisamos por e-mail quando o plano estiver perto de
          vencer.
        </li>
        <li>Se você renovar antes do fim, os dias que faltam são somados ao novo período.</li>
        <li>Se o preço mudar, o novo valor só vale na sua próxima compra. O período já pago não muda.</li>
      </ul>
    ),
  },
  {
    titulo: "Cancelamento e dinheiro de volta",
    corpo: (
      <ul>
        <li>Não há fidelidade nem multa. Para cancelar, basta não renovar: o acesso vai até o fim do período pago.</li>
        <li>
          Na primeira compra, você tem {PLANO_PRO.garantiaDias} dias, a partir do pagamento, para desistir e receber todo o dinheiro de
          volta, sem precisar explicar o motivo. Peça pelos contatos do fim desta página. Com a devolução, o acesso pago termina.
        </li>
        <li>Nada aqui diminui os direitos que o Código de Defesa do Consumidor garante a você.</li>
      </ul>
    ),
  },
  {
    titulo: "Os dados que você cadastra",
    corpo: (
      <>
        <p>
          Os dados do seu estúdio e dos seus clientes são seus. A gente só usa para o sistema funcionar, como explica a{" "}
          <Link href="/privacidade">Política de privacidade</Link>.
        </p>
        <p>Como é o estúdio que atende o cliente, cabe a você:</p>
        <ul>
          <li>cadastrar só o que for necessário para o atendimento e ter autorização do cliente para isso;</li>
          <li>conferir a ficha de saúde e o termo com o cliente antes da sessão;</li>
          <li>seguir as regras de vigilância sanitária e as leis sobre tatuagem em menores de idade;</li>
          <li>baixar e guardar cópia do que for obrigado a manter, como a planilha do financeiro.</li>
        </ul>
      </>
    ),
  },
  {
    titulo: "O que não pode",
    corpo: (
      <ul>
        <li>Usar o sistema para algo ilegal ou cadastrar dados de alguém sem permissão.</li>
        <li>Tentar entrar na conta de outro estúdio, derrubar o sistema ou burlar o pagamento.</li>
        <li>Copiar, revender ou alugar o sistema.</li>
      </ul>
    ),
  },
  {
    titulo: "Suspensão da conta",
    corpo: (
      <p>
        Podemos suspender uma conta que descumpra estes termos ou coloque outras pessoas em risco. Sempre que der, avisamos antes e damos
        a chance de corrigir. Quando o plano vence, o acesso para, e os dados continuam guardados pelo prazo que está na Política de
        privacidade.
      </p>
    ),
  },
  {
    titulo: "Funcionamento do sistema",
    corpo: (
      <>
        <p>
          Trabalhamos para o inkgestao ficar sempre no ar, mas ele pode parar por manutenção, falha de internet ou problema em empresas que
          usamos, como as de hospedagem e de pagamento. Podemos melhorar, mudar ou retirar funções.
        </p>
        <p>
          Se um dia o inkgestao for encerrado, avisaremos com pelo menos 30 dias, para você copiar seus dados, e devolveremos o valor do
          período pago que não for usado.
        </p>
        <p>Respondemos pelos danos que causarmos, nos limites da lei. Não respondemos pelo serviço que o estúdio presta ao cliente dele.</p>
      </>
    ),
  },
  {
    titulo: "Mudanças nestes termos",
    corpo: (
      <p>
        Se mudarmos algo importante, avisaremos por e-mail ou dentro do sistema antes de valer. Quem não concordar pode parar de usar e
        pedir a exclusão da conta.
      </p>
    ),
  },
  {
    titulo: "Lei e contato",
    corpo: (
      <>
        <p>Valem as leis do Brasil. Se houver um problema que a gente não consiga resolver conversando, você pode procurar a Justiça da sua cidade.</p>
        <Contato assunto="Olá! Tenho uma dúvida sobre os termos de uso do inkgestao." />
      </>
    ),
  },
];

export default function TermosPage() {
  return (
    <Documento
      titulo="Termos de uso"
      resumo={
        <p>
          Em resumo: você testa {PLANO_PRO.testeGratisDias} dias de graça, paga só se quiser continuar e nada renova sozinho. Os dados são
          seus. Ao criar uma conta, você concorda com as regras abaixo.
        </p>
      }
      secoes={SECOES}
      outro={{ href: "/privacidade", rotulo: "Política de privacidade" }}
    />
  );
}
