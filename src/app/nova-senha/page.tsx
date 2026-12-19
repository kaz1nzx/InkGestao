import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { criarNovaSenha } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Criar senha nova | inkgestao", robots: { index: false, follow: false } };

type Props = PageProps<"/nova-senha">;

const AVISOS: Record<string, string> = {
  igual: "Essa é a sua senha antiga. Escolha uma diferente.",
  fraca: "Essa senha é muito fácil de adivinhar. Escolha outra.",
  falha: "Não foi possível salvar a senha. Tente de novo.",
};

export default function NovaSenhaPage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const sp = await searchParams;
  const codigo = typeof sp.token_hash === "string" && sp.token_hash ? sp.token_hash : null;

  // Sem o código do e-mail, só continua quem já está com a sessão aberta.
  let email = "";
  if (!codigo) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims) redirect("/esqueci-senha?erro=link");
    email = String(data.claims.email ?? "");
  }
  const aviso = typeof sp.erro === "string" ? AVISOS[sp.erro] : undefined;

  return (
    <AuthForm
      titulo="Crie uma senha nova"
      subtitulo={email ? `Para a conta ${email}.` : "Digite a senha duas vezes para não errar."}
      aviso={
        aviso && (
          <p role="alert" className="mt-6 rounded-[4px] border border-erro/30 bg-erro/10 px-3.5 py-2.5 text-red-300">
            {aviso}
          </p>
        )
      }
      botao="Salvar a senha nova"
      acao={criarNovaSenha.bind(null, codigo)}
      campos={[
        {
          name: "senha",
          label: "Senha nova",
          type: "password",
          required: true,
          autoComplete: "new-password",
          minLength: 8,
          dica: "Pelo menos 8 caracteres.",
        },
        { name: "repetir", label: "Repita a senha nova", type: "password", required: true, autoComplete: "new-password", minLength: 8 },
      ]}
      rodape={{ texto: "Não quer trocar?", link: "/login", rotulo: "Voltar para a entrada" }}
    />
  );
}
