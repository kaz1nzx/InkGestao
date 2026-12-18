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
      rodape={{ texto: "É um estúdio?", link: "/login", rotulo: "Entrar pela tela normal" }}
    />
  );
}
