"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { contexto, ErroCampo, marcado, mensagemErro, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";
import { PERGUNTAS, type Respostas } from "@/lib/anamnese";

export async function salvarAnamnese(_: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  let id: string;
  try {
    const cliente_id = textoObrigatorio(fd, "cliente_id", "o cliente");
    const respostas: Respostas = {};
    for (const p of PERGUNTAS) {
      const r = fd.get(`p_${p.id}`);
      if (r !== "sim" && r !== "nao") throw new ErroCampo(`Responda: "${p.texto}"`);
      respostas[p.id] = { resposta: r, ...(texto(fd, `d_${p.id}`) && { detalhe: texto(fd, `d_${p.id}`)! }) };
    }
    if (respostas.maior_idade.resposta === "nao") {
      throw new ErroCampo("Menor de idade precisa de autorização presencial do responsável legal. Registre a ficha no nome do responsável.");
    }
    if (!marcado(fd, "aceita_termo")) throw new ErroCampo("O cliente precisa aceitar o termo de consentimento.");
    const assinatura = String(fd.get("assinatura") ?? "");
    if (!assinatura.startsWith("data:image/png;base64,")) throw new ErroCampo("Falta a assinatura do cliente.");

    const { data, error } = await supabase
      .from("anamneses")
      .insert({
        cliente_id,
        respostas,
        observacoes: texto(fd, "observacoes"),
        aceita_termo: true,
        autoriza_imagem: marcado(fd, "autoriza_imagem"),
        assinatura,
      })
      .select("id")
      .single();
    if (error) throw error;
    id = data.id;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  redirect(`/painel/anamnese/${id}`);
}
