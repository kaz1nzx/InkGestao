"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { contexto, ErroCampo, marcado, mensagemErro, numero, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";
import type { Enums } from "@/lib/database.types";

export async function salvarOrcamento(id: string | null, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  let destino = id;
  try {
    const valor_total = numero(fd, "valor_total");
    const valor_sinal = numero(fd, "valor_sinal");
    if (valor_sinal > valor_total) throw new ErroCampo("O sinal não pode ser maior que o valor total.");
    const sessoes = Math.max(1, Math.round(numero(fd, "sessoes_estimadas", 1)));
    const dados = {
      cliente_id: textoObrigatorio(fd, "cliente_id", "o cliente"),
      profissional_id: texto(fd, "profissional_id"),
      ideia: textoObrigatorio(fd, "ideia", "a ideia da tattoo"),
      estilo: texto(fd, "estilo"),
      local_corpo: texto(fd, "local_corpo"),
      tamanho: texto(fd, "tamanho"),
      colorida: marcado(fd, "colorida"),
      valor_total,
      valor_sinal,
      sessoes_estimadas: sessoes,
      validade: texto(fd, "validade") ?? undefined,
      observacoes: texto(fd, "observacoes"),
    };
    if (id) {
      const { error } = await supabase.from("orcamentos").update(dados).eq("id", id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase.from("orcamentos").insert(dados).select("id").single();
      if (error) throw error;
      destino = data.id;
    }
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  redirect(`/painel/orcamentos/${destino}`);
}

export async function mudarEtapa(id: string, status: Enums<"status_orcamento">) {
  const { supabase } = await contexto();
  await supabase.from("orcamentos").update({ status }).eq("id", id);
  revalidatePath("/painel", "layout");
}

export async function apagarOrcamento(id: string) {
  const { supabase } = await contexto();
  await supabase.from("orcamentos").delete().eq("id", id);
  revalidatePath("/painel", "layout");
  redirect("/painel/orcamentos");
}
