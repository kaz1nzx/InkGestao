"use server";

import { revalidatePath } from "next/cache";
import { contexto, marcado, mensagemErro, numero, texto, textoObrigatorio, ErroCampo, type EstadoAcao } from "@/lib/app";

export async function salvarServico(id: string | null, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const duracao = Math.round(numero(fd, "duracao_minutos", 60));
    if (duracao <= 0) throw new ErroCampo("A duração precisa ser maior que zero.");
    const dados = {
      nome: textoObrigatorio(fd, "nome", "o nome do serviço"),
      descricao: texto(fd, "descricao"),
      duracao_minutos: duracao,
      preco: numero(fd, "preco"),
      ativo: id ? marcado(fd, "ativo") : true,
    };
    const { error } = id
      ? await supabase.from("servicos").update(dados).eq("id", id)
      : await supabase.from("servicos").insert(dados);
    if (error) throw error;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: id ? "Serviço salvo." : "Serviço adicionado." };
}

export async function apagarServico(id: string) {
  const { supabase } = await contexto();
  await supabase.from("servicos").delete().eq("id", id);
  revalidatePath("/painel", "layout");
}
