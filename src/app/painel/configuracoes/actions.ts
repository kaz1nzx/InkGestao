"use server";

import { revalidatePath } from "next/cache";
import { mensagemErro, numero, sessao, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";

export async function salvarPerfil(_: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  // perfil pode ser editado mesmo com o plano vencido
  const { supabase, userId } = await sessao();
  try {
    const meta = numero(fd, "meta_mensal");
    const { error } = await supabase
      .from("perfis")
      .update({
        nome: textoObrigatorio(fd, "nome", "seu nome"),
        nome_estudio: texto(fd, "nome_estudio"),
        telefone: texto(fd, "telefone"),
        meta_mensal: meta > 0 ? meta : null,
      })
      .eq("id", userId);
    if (error) throw error;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: "Dados salvos." };
}
