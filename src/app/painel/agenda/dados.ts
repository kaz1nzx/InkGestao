import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buscarTudo } from "@/lib/app";
import type { Database } from "@/lib/database.types";

/** Listas usadas nos formulários de sessão e orçamento. */
export async function opcoesDoEstudio(supabase: SupabaseClient<Database>) {
  const [clientes, { data: servicos }, { data: profissionais }] = await Promise.all([
    buscarTudo((ini, fim) => supabase.from("clientes").select("id, nome").order("nome").order("id").range(ini, fim)),
    supabase.from("servicos").select("id, nome, preco, duracao_minutos").eq("ativo", true).order("nome"),
    supabase.from("profissionais").select("id, nome").eq("ativo", true).order("nome"),
  ]);
  return {
    clientes,
    servicos: (servicos ?? []).map((s) => ({ ...s, preco: Number(s.preco) })),
    profissionais: profissionais ?? [],
  };
}
