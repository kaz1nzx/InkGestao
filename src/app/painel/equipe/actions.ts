"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { contexto, marcado, mensagemErro, numero, texto, textoObrigatorio, ErroCampo, type EstadoAcao } from "@/lib/app";

export async function salvarProfissional(id: string | null, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const comissao = numero(fd, "comissao_percentual");
    if (comissao < 0 || comissao > 100) throw new ErroCampo("A comissão precisa estar entre 0% e 100%.");
    const dados = {
      nome: textoObrigatorio(fd, "nome", "o nome"),
      telefone: texto(fd, "telefone"),
      cor: texto(fd, "cor") ?? "#f2f2f2",
      comissao_percentual: comissao,
      ativo: id ? marcado(fd, "ativo") : true,
    };
    const { error } = id
      ? await supabase.from("profissionais").update(dados).eq("id", id)
      : await supabase.from("profissionais").insert(dados);
    if (error) throw error;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  redirect("/painel/equipe");
}

export async function apagarProfissional(id: string) {
  const { supabase } = await contexto();
  // Sessões antigas mantêm o registro (profissional_id vira nulo). Os acertos somem, mas a despesa já paga fica.
  await supabase.from("profissionais").delete().eq("id", id);
  revalidatePath("/painel", "layout");
  redirect("/painel/equipe");
}
