import { Suspense } from "react";
import { AjudaWhatsApp } from "@/components/ajuda-whatsapp";
import { AuthForm } from "@/components/auth-form";
import { confirmarEmail, reenviarConfirmacao } from "@/app/auth/actions";

export const metadata = { title: "Confirmar e-mail | inkgestao", robots: { index: false, follow: false } };

type Props = PageProps<"/confirmar-email">;

export default function ConfirmarEmailPage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const sp = await searchParams;

  // Chegou pelo link do e-mail.
  if (typeof sp.token_hash === "string" && sp.token_hash) {
    return (
      <AuthForm
        key="confirmar"
        titulo="Confirme seu e-mail"
        subtitulo="Toque no botão para liberar a sua conta."
        botao="Confirmar e entrar"
        acao={confirmarEmail.bind(null, sp.token_hash)}
        campos={[]}
        rodape={{ texto: "Já confirmou?", link: "/login", rotulo: "Entrar" }}
      />
    );
  }

  return (
    <AuthForm
      key="reenviar"
      titulo="Confirme seu e-mail"
      subtitulo="Digite o e-mail que você usou no cadastro e enviamos outro link."
      aviso={
        sp.erro === "link" && (
          <p role="alert" className="mt-6 rounded-[4px] border border-alerta/40 bg-alerta/10 px-3.5 py-2.5 text-amber-200">
            Esse link venceu ou já foi usado. Se você já confirmou, é só entrar. Se não, peça outro aqui embaixo.
          </p>
        )
      }
      botao="Enviar outro link"
      acao={reenviarConfirmacao}
      campos={[{ name: "email", label: "E-mail", type: "email", required: true, autoComplete: "email" }]}
      ajuda={<AjudaWhatsApp mensagem="Olá! Não consegui confirmar meu e-mail no inkgestao e preciso de ajuda." />}
      rodape={{ texto: "Já confirmou?", link: "/login", rotulo: "Entrar" }}
    />
  );
}
