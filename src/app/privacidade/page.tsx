import type { Metadata } from "next";
import Link from "next/link";
import { Contato, Documento, type Secao } from "@/components/site/documento";

export const metadata: Metadata = {
  title: "Política de privacidade | inkgestao",
  description: "Quais dados o inkgestao guarda, para que servem, com quem são compartilhados e como pedir a exclusão.",
};

const SECOES: Secao[] = [
  {
    titulo: "Quem cuida dos dados",
    corpo: (
      <>
        <p>São duas situações diferentes:</p>
        <ul>
          <li>
            <strong>Dados da conta do estúdio</strong> (quem assina o inkgestao): nós decidimos como são usados. Na lei, somos o
            “controlador”.
          </li>
          <li>
            <strong>Dados dos clientes do estúdio</strong> (quem faz a tatuagem): quem decide é o estúdio. Nós só guardamos e mostramos para
            ele. Na lei, somos o “operador”.
          </li>
        </ul>
        <p>Se você é cliente de um estúdio e quer ver, corrigir ou apagar seus dados, fale primeiro com o estúdio. Se ele precisar de ajuda, nós ajudamos.</p>
      </>
    ),
  },
  {
    titulo: "Quais dados guardamos",
    corpo: (
      <ul>
        <li>
          <strong>Da conta:</strong> seu nome, nome do estúdio, e-mail, WhatsApp e senha. A senha fica embaralhada, e nem nós conseguimos ler.
        </li>
        <li>
          <strong>Do pagamento:</strong> plano, valor, data e situação. O CPF ou CNPJ vai para o Asaas emitir a cobrança e não fica guardado
          conosco. O número do cartão é digitado no Asaas, e nunca passa por nós.
        </li>
        <li>
          <strong>Do trabalho do estúdio:</strong> nome, telefone, e-mail, Instagram, data de nascimento e observações dos clientes, além de
          orçamentos, sessões, pagamentos, equipe, despesas e estoque.
        </li>
        <li>
          <strong>Da ficha de saúde:</strong> respostas sobre alergias, remédios, doenças, gravidez e outros cuidados, o aceite do termo e a
          assinatura feita na tela.
        </li>
        <li>
          <strong>Técnicos:</strong> data, hora e endereço de internet (IP) dos acessos, para segurança e para achar erros.
        </li>
      </ul>
    ),
  },
  {
    titulo: "Para que usamos",
    corpo: (
      <>
        <ul>
          <li>Fazer o sistema funcionar e prestar o serviço que você contratou.</li>
          <li>Receber pagamentos e cumprir obrigações da lei, como as fiscais.</li>
          <li>Enviar e-mails necessários: confirmação de conta, senha nova e aviso de plano vencendo.</li>
          <li>Dar suporte, evitar fraudes e proteger as contas.</li>
        </ul>
        <p>
          <strong>Não vendemos dados, não mostramos propaganda e não usamos a ficha de saúde para mais nada</strong> além de mostrá-la ao
          estúdio que atendeu a pessoa.
        </p>
      </>
    ),
  },
  {
    titulo: "Dados de saúde",
    corpo: (
      <>
        <p>
          A lei trata dados de saúde como sensíveis, com proteção maior. O estúdio deve explicar ao cliente para que serve a ficha e ter a
          autorização dele antes de preencher.
        </p>
        <p>
          Cada ficha só aparece para o estúdio que a criou e não pode ser alterada depois de assinada. Só acessamos os dados de um estúdio se
          ele pedir suporte, para resolver um problema de segurança ou se a lei obrigar.
        </p>
      </>
    ),
  },
  {
    titulo: "Com quem compartilhamos",
    corpo: (
      <>
        <p>Só com as empresas que fazem o sistema funcionar, e só o necessário:</p>
        <ul>
          <li><strong>Supabase:</strong> guarda o banco de dados, em servidores em São Paulo.</li>
          <li><strong>Vercel:</strong> hospeda o site. Pode processar dados fora do Brasil, como nos Estados Unidos.</li>
          <li><strong>Asaas:</strong> recebe os pagamentos da assinatura.</li>
          <li><strong>Google (Gmail):</strong> entrega os e-mails que enviamos. Também pode processar dados fora do Brasil.</li>
        </ul>
        <p>
          As mensagens de WhatsApp só saem quando o estúdio toca no botão e envia. Também podemos entregar dados a autoridades quando a lei ou
          a Justiça mandar.
        </p>
      </>
    ),
  },
  {
    titulo: "Cookies",
    corpo: (
      <p>
        Usamos só os cookies que mantêm você conectado. Seu navegador também guarda preferências simples, como o menu recolhido e o tutorial já
        visto. Não usamos cookies de propaganda nem de rastreamento.
      </p>
    ),
  },
  {
    titulo: "Por quanto tempo guardamos",
    corpo: (
      <ul>
        <li>Enquanto a conta existir, os dados ficam guardados.</li>
        <li>
          Se o plano vencer, guardamos tudo por pelo menos 12 meses, para você poder voltar. Depois disso, podemos apagar a conta, com aviso por
          e-mail 30 dias antes.
        </li>
        <li>Se você pedir a exclusão, apagamos a conta e os dados do estúdio em até 15 dias.</li>
        <li>Registros de pagamento da assinatura podem ficar guardados pelo prazo que a lei exige.</li>
      </ul>
    ),
  },
  {
    titulo: "Segurança",
    corpo: (
      <>
        <p>
          O acesso é por conexão segura e com senha, e o banco de dados separa os estúdios: um não enxerga os dados do outro. Nenhum sistema é
          100% livre de risco. Por isso, use uma senha forte e só sua.
        </p>
        <p>
          Se acontecer um problema de segurança que possa prejudicar você ou seus clientes, avisaremos os estúdios atingidos e a Autoridade
          Nacional de Proteção de Dados (ANPD).
        </p>
      </>
    ),
  },
  {
    titulo: "Seus direitos",
    corpo: (
      <>
        <p>A Lei Geral de Proteção de Dados (LGPD) garante que você pode, de graça:</p>
        <ul>
          <li>saber se temos dados seus e receber uma cópia;</li>
          <li>corrigir o que estiver errado;</li>
          <li>pedir para apagar, bloquear ou levar seus dados para outro serviço;</li>
          <li>saber com quem compartilhamos;</li>
          <li>retirar uma autorização que tenha dado.</li>
        </ul>
        <p>Peça pelos contatos do fim desta página. Respondemos em até 15 dias e podemos confirmar que é você mesmo antes de atender. Se não ficar satisfeito, você pode reclamar à ANPD.</p>
      </>
    ),
  },
  {
    titulo: "Menores de idade",
    corpo: (
      <p>
        Contas no inkgestao são só para maiores de 18 anos. A ficha de saúde também não aceita menor: nesse caso, o estúdio deve seguir a lei e
        tratar direto com o responsável legal.
      </p>
    ),
  },
  {
    titulo: "Mudanças e contato",
    corpo: (
      <>
        <p>
          Se mudarmos algo importante aqui, avisaremos por e-mail ou dentro do sistema. Para dúvidas e pedidos sobre seus dados, fale com a gente:
        </p>
        <Contato assunto="Olá! Tenho um pedido sobre os meus dados no inkgestao." />
        <p>
          Veja também os <Link href="/termos">Termos de uso</Link>.
        </p>
      </>
    ),
  },
];

export default function PrivacidadePage() {
  return (
    <Documento
      titulo="Política de privacidade"
      resumo={
        <p>
          Em resumo: guardamos só o que o estúdio precisa para trabalhar, não vendemos dados e não mostramos propaganda. Cada estúdio vê apenas
          os próprios registros, e você pode pedir para apagar tudo.
        </p>
      }
      secoes={SECOES}
      outro={{ href: "/termos", rotulo: "Termos de uso" }}
    />
  );
}
