"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ehAdmin } from "@/lib/admin";

export type EstadoForm = { erro?: string; mensagem?: string };

function traduzirErro(msg: string): string {
  if (msg.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
  if (msg.includes("Email not confirmed")) return "Confirme seu e-mail antes de entrar.";
  if (msg.includes("already registered")) return "Este e-mail já tem cadastro.";
  if (msg.includes("Password should be")) return "A senha precisa ter pelo menos 8 caracteres.";
  return msg;
}

export async function entrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("senha") ?? ""),
  });
  if (error) return { erro: traduzirErro(error.message) };
  redirect(ehAdmin(data.user) ? "/admin" : "/painel");
}

export async function cadastrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  if (String(formData.get("senha") ?? "").length < 8) {
    return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  }
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  // nome, nome_estudio e telefone vão para a tabela perfis
  // pelo gatilho handle_new_user do banco.
  const { data, error } = await supabase.auth.signUp({
    email: String(formData.get("email") ?? ""),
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
  if (error) return { erro: traduzirErro(error.message) };
  if (!data.session) {
    return { mensagem: "Conta criada! Confira seu e-mail para confirmar o cadastro." };
  }
  redirect("/painel");
}

export async function entrarAdmin(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("senha") ?? ""),
  });
  if (error) return { erro: traduzirErro(error.message) };
  if (!ehAdmin(data.user)) {
    // Conta de estúdio não entra aqui: desfaz o login para não deixar sessão aberta.
    await supabase.auth.signOut();
    return { erro: "Esta conta não é de administrador. Estúdios entram pela tela de login normal." };
  }
  redirect("/admin");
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
