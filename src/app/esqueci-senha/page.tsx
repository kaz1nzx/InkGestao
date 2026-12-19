import { Suspense } from "react";
import { AjudaWhatsApp } from "@/components/ajuda-whatsapp";
import { AuthForm } from "@/components/auth-form";
import { pedirNovaSenha } from "@/app/auth/actions";

export const metadata = { title: "Esqueci minha senha | inkgestao" };

type Props = PageProps<"/esqueci-senha">;

export default function EsqueciSenhaPage(props: Props) {
  return (
    <AuthForm
      titulo="Esqueci minha senha"
      subtitulo="Digite o e-mail da sua conta. Enviamos um link para você criar uma senha nova."
      aviso={
        <Suspense>
          <LinkVencido searchParams={props.searchParams} />
        </Suspense>
      }
      botao="Enviar o link"
      acao={pedirNovaSenha}
      campos={[{ name: "email", label: "E-mail", type: "email", required: true, autoComplete: "email" }]}
      ajuda={<AjudaWhatsApp mensagem="Olá! Esqueci a senha do inkgestao e preciso de ajuda para entrar." />}
      rodape={{ texto: "Lembrou a senha?", link: "/login", rotulo: "Entrar" }}
    />
  );
}

async function LinkVencido({ searchParams }: { searchParams: Props["searchParams"] }) {
  if ((await searchParams).erro !== "link") return null;
  return (
    <p role="alert" className="mt-6 rounded-[4px] border border-alerta/40 bg-alerta/10 px-3.5 py-2.5 text-amber-200">
      Esse link venceu ou já foi usado. Peça um novo aqui embaixo e abra o e-mail mais recente.
    </p>
  );
}
