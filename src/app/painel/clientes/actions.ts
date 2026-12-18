"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { contexto, mensagemErro, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";

export async function salvarCliente(id: string | null, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  let destino: string;
  try {
    const dados = {
      nome: textoObrigatorio(fd, "nome", "o nome"),
      telefone: texto(fd, "telefone"),
      email: texto(fd, "email"),
      instagram: texto(fd, "instagram")?.replace(/^@/, "") ?? null,
      data_nascimento: texto(fd, "data_nascimento"),
      observacoes: texto(fd, "observacoes"),
    };
    if (id) {
      const { error } = await supabase.from("clientes").update(dados).eq("id", id);
      if (error) throw error;
      destino = `/painel/clientes/${id}`;
    } else {
      const { data, error } = await supabase.from("clientes").insert(dados).select("id").single();
      if (error) throw error;
      // Só volta para telas do próprio painel (o campo vem do formulário e pode ser adulterado).
      const pedido = texto(fd, "voltar");
      const volta = pedido && /^\/painel\/[\w\-/]*$/.test(pedido) ? pedido : null;
      destino = volta ? `${volta}${volta.includes("?") ? "&" : "?"}cliente=${data.id}` : `/painel/clientes/${data.id}`;
    }
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  redirect(destino);
}

export async function apagarCliente(id: string) {
  const { supabase } = await contexto();
  const { error } = await supabase.from("clientes").delete().eq("id", id);
  if (error) redirect(`/painel/clientes/${id}?erro=vinculado`);
  revalidatePath("/painel", "layout");
  redirect("/painel/clientes");
}
