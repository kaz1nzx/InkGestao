"use server";

import { revalidatePath } from "next/cache";
import { contexto, ErroCampo, hojeSP, marcado, mensagemErro, numero, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";

export async function lancarDespesa(_: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const valor = numero(fd, "valor");
    if (valor <= 0) throw new ErroCampo("Informe um valor maior que zero.");
    const { error } = await supabase.from("despesas").insert({
      descricao: textoObrigatorio(fd, "descricao", "a descrição"),
      categoria: texto(fd, "categoria") ?? "outros",
      valor,
      data: texto(fd, "data") ?? hojeSP(),
      paga: marcado(fd, "paga"),
      observacoes: texto(fd, "observacoes"),
    });
    if (error) throw error;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: "Despesa lançada." };
}

export async function alternarPaga(id: string, paga: boolean) {
  const { supabase } = await contexto();
  await supabase.from("despesas").update({ paga }).eq("id", id);
  revalidatePath("/painel", "layout");
}

export async function apagarDespesa(id: string) {
  const { supabase } = await contexto();
  await supabase.from("despesas").delete().eq("id", id);
  revalidatePath("/painel", "layout");
}
