import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { entrarAdmin } from "@/app/auth/actions";

export const metadata = { title: "Administração | inkgestao", robots: { index: false, follow: false } };

export default function LoginAdminPage() {
  return (
    <AuthForm
      titulo="Administração"
      subtitulo="Acesso exclusivo do administrador do inkgestao."
      botao="Entrar como administrador"
      acao={entrarAdmin}
      campos={[
        { name: "email", label: "E-mail do administrador", type: "email", required: true, autoComplete: "username" },
        { name: "senha", label: "Senha", type: "password", required: true, autoComplete: "current-password" },
      ]}
      ajuda={
        <Link href="/esqueci-senha" className="inline-flex min-h-11 items-center font-medium text-tinta-clara underline underline-offset-4">
          Esqueci minha senha
        </Link>
      }
      rodape={{ texto: "É um estúdio?", link: "/login", rotulo: "Entrar pela tela normal" }}
    />
  );
}
