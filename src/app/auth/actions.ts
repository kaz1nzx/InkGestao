"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ehAdmin } from "@/lib/admin";
import { linkWhatsApp } from "@/lib/format";
import { WHATSAPP_VENDAS } from "@/lib/plano";

export type EstadoForm = {
  erro?: string;
  mensagem?: string;
  /** Próximo passo, mostrado junto da mensagem. */
  link?: { href: string; rotulo: string };
};

const JA_TEM_CADASTRO: EstadoForm = {
  erro: "Este e-mail já tem cadastro. Entre com a sua senha.",
  link: { href: "/esqueci-senha", rotulo: "Esqueci minha senha" },
};

// O Supabase só deixa pedir outro e-mail para o mesmo endereço depois de alguns segundos.
const acabouDeEnviar = (msg: string) => msg.includes("you can only request this after");

function traduzirErro(msg: string): EstadoForm {
  if (msg.includes("Invalid login credentials")) return { erro: "E-mail ou senha incorretos." };
  if (msg.includes("Email not confirmed")) {
    return {
      erro: "Falta confirmar o seu e-mail. Abra o link que enviamos quando você criou a conta.",
      link: { href: "/confirmar-email", rotulo: "Não recebi, enviar outro link" },
    };
  }
  if (msg.includes("already registered")) return JA_TEM_CADASTRO;
  if (msg.includes("known to be weak")) return { erro: "Esta senha é muito comum ou já vazou na internet. Escolha outra." };
  if (msg.includes("Password should be")) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (msg.includes("rate limit")) return { erro: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo." };
  if (acabouDeEnviar(msg)) return { erro: "Acabamos de enviar um link para este e-mail. Espere um minuto para pedir outro." };
  if (/mail.*invalid/i.test(msg)) return { erro: "E-mail inválido. Confira se está escrito certo." };
  console.error("[inkgestao auth]", msg);
  if (/sending .*email|not authorized/i.test(msg)) {
    const zap = linkWhatsApp(WHATSAPP_VENDAS, "Olá! O e-mail do inkgestao não chegou e preciso de ajuda para entrar.");
    return {
      erro: "Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos ou fale com a gente.",
      link: zap ? { href: zap, rotulo: "Falar pelo WhatsApp" } : undefined,
    };
  }
  return { erro: "Não foi possível concluir. Tente de novo em instantes." };
}

export async function entrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("senha") ?? ""),
  });
  if (error) return traduzirErro(error.message);
  redirect(ehAdmin(data.user) ? "/admin" : "/painel");
}

export async function cadastrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  if (String(formData.get("senha") ?? "").length < 8) {
    return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  }
  const email = String(formData.get("email") ?? "").trim();
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  // nome, nome_estudio e telefone vão para a tabela perfis
  // pelo gatilho handle_new_user do banco.
  const { data, error } = await supabase.auth.signUp({
    email,
    password: String(formData.get("senha") ?? ""),
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        nome: String(formData.get("nome") ?? ""),
        nome_estudio: String(formData.get("nome_estudio") ?? "") || null,
        telefone: String(formData.get("telefone") ?? "") || null,
      },
    },
  });
  if (error) return traduzirErro(error.message);
  // Com a confirmação de e-mail ligada, o Supabase não dá erro quando a conta já existe:
  // devolve um usuário sem nenhuma forma de entrada e não envia nada.
  if (data.user?.identities?.length === 0) return JA_TEM_CADASTRO;
  if (!data.session) {
    return {
      mensagem: `Falta só confirmar: enviamos um link para ${email}. Se não aparecer, olhe também a caixa de spam. Se o e-mail estiver errado, corrija aqui em cima e crie de novo.`,
      link: { href: "/confirmar-email", rotulo: "Não recebi, enviar outro link" },
    };
  }
  redirect("/painel");
}

/** Confirma o e-mail do cadastro. Assim como na senha nova, o código do link só é gasto quando a pessoa toca no botão. */
export async function confirmarEmail(codigo: string): Promise<EstadoForm> {
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: "email", token_hash: codigo });
  redirect(error ? "/confirmar-email?erro=link" : "/painel");
}

/** Envia outro link de confirmação para quem criou a conta e não recebeu o primeiro. */
export async function reenviarConfirmacao(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { erro: "Digite o seu e-mail." };
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error && !acabouDeEnviar(error.message)) return traduzirErro(error.message);
  return {
    mensagem: "Se este e-mail estiver esperando confirmação, o link chega em alguns minutos. Se não aparecer, olhe também a caixa de spam.",
  };
}

export async function entrarAdmin(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("senha") ?? ""),
  });
  if (error) return traduzirErro(error.message);
  if (!ehAdmin(data.user)) {
    // Conta de estúdio não entra aqui: desfaz o login para não deixar sessão aberta.
    await supabase.auth.signOut();
    return { erro: "Esta conta não é de administrador. Estúdios entram pela tela de login normal." };
  }
  redirect("/admin");
}

/** Envia o e-mail com o link para criar uma senha nova. */
export async function pedirNovaSenha(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { erro: "Digite o seu e-mail." };
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/nova-senha` });

  // Se um link acabou de sair, a resposta é a mesma de quando dá certo.
  if (error && !acabouDeEnviar(error.message)) return traduzirErro(error.message);
  // Não diz se a conta existe, para ninguém descobrir quem é cliente testando e-mails.
  return {
    mensagem: "Se este e-mail tiver uma conta, o link chega em alguns minutos. Se não aparecer, olhe também a caixa de spam.",
  };
}

/**
 * Salva a senha nova. O código vem do link do e-mail e só é gasto aqui, no envio do formulário:
 * assim o link funciona em outro aparelho e não se perde quando o antivírus do e-mail "abre" o link antes.
 */
export async function criarNovaSenha(codigo: string | null, _: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const senha = String(formData.get("senha") ?? "");
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (senha !== String(formData.get("repetir") ?? "")) return { erro: "As duas senhas estão diferentes. Confira e digite de novo." };

  const supabase = await createClient();
  if (codigo) {
    const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: codigo });
    if (error) redirect("/esqueci-senha?erro=link");
  }
  const { data: sessao } = await supabase.auth.getClaims();
  if (!sessao?.claims) redirect("/esqueci-senha?erro=link");

  const { data, error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    const motivo = error.code === "same_password" ? "igual" : error.code === "weak_password" ? "fraca" : "falha";
    if (motivo === "falha") console.error("[inkgestao auth] senha nova:", error.code, error.message);
    // O código do e-mail já foi gasto: volta para a tela sem ele, com a sessão que acabou de abrir.
    redirect(`/nova-senha?erro=${motivo}`);
  }
  // Se alguém estava usando a conta com a senha antiga, sai agora.
  await supabase.auth.signOut({ scope: "others" });
  redirect(ehAdmin(data.user) ? "/admin" : "/painel");
}

export async function sairAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
