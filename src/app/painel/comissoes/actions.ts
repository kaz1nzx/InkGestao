"use server";

import { revalidatePath } from "next/cache";
import { contexto, ErroCampo, mensagemErro, numero, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";

export async function registrarAcerto(profissionalId: string, de: string, ate: string, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const valor = numero(fd, "valor");
    if (valor <= 0) throw new ErroCampo("Informe o valor pago ao tatuador.");
    const { error } = await supabase.from("acertos").insert({
      profissional_id: profissionalId,
      periodo_inicio: de,
      periodo_fim: ate,
      valor,
      pago_em: textoObrigatorio(fd, "pago_em", "a data do pagamento"),
      observacoes: texto(fd, "observacoes"),
    });
    if (error) throw error;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: "Acerto registrado." };
}

export async function apagarAcerto(id: string) {
  const { supabase } = await contexto();
  await supabase.from("acertos").delete().eq("id", id);
  revalidatePath("/painel", "layout");
}
