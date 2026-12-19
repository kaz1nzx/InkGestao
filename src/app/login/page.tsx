import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { entrar } from "@/app/auth/actions";

export const metadata = { title: "Entrar | inkgestao" };

export default function LoginPage() {
  return (
    <AuthForm
      titulo="Entrar"
      subtitulo="Acesse a agenda e o financeiro do seu estúdio."
      botao="Entrar"
      acao={entrar}
      campos={[
        { name: "email", label: "E-mail", type: "email", required: true, autoComplete: "email" },
        { name: "senha", label: "Senha", type: "password", required: true, autoComplete: "current-password" },
      ]}
      ajuda={
        <Link href="/esqueci-senha" className="inline-flex min-h-11 items-center font-medium text-tinta-clara underline underline-offset-4">
          Esqueci minha senha
        </Link>
      }
      rodape={{ texto: "Ainda não tem conta?", link: "/cadastro", rotulo: "Testar grátis" }}
    />
  );
}
