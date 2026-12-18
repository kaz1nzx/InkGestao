import { AuthForm } from "@/components/auth-form";
import { cadastrar } from "@/app/auth/actions";
import { PLANO_PRO } from "@/lib/plano";

export const metadata = { title: "Criar conta | inkgestao" };

export default function CadastroPage() {
  return (
    <AuthForm
      titulo="Crie a conta do seu estúdio"
      subtitulo={`${PLANO_PRO.testeGratisDias} dias grátis com tudo liberado. Não pedimos cartão.`}
      botao="Criar conta"
      acao={cadastrar}
      campos={[
        { name: "nome", label: "Seu nome", required: true, autoComplete: "name" },
        { name: "nome_estudio", label: "Nome do estúdio", autoComplete: "organization" },
        { name: "telefone", label: "WhatsApp", type: "tel", autoComplete: "tel", placeholder: "(11) 90000-0000" },
        { name: "email", label: "E-mail", type: "email", required: true, autoComplete: "email" },
        {
          name: "senha",
          label: "Senha",
          type: "password",
          required: true,
          autoComplete: "new-password",
          minLength: 8,
          dica: "Pelo menos 8 caracteres.",
        },
      ]}
      rodape={{ texto: "Já tem conta?", link: "/login", rotulo: "Entrar" }}
    />
  );
}
