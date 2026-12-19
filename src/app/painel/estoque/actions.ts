"use server";

import { revalidatePath } from "next/cache";
import { contexto, ErroCampo, mensagemErro, numero, texto, textoObrigatorio, type EstadoAcao } from "@/lib/app";

export async function salvarProduto(id: string | null, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const dados = {
      nome: textoObrigatorio(fd, "nome", "o nome do produto"),
      categoria: texto(fd, "categoria") ?? "outros",
      unidade: texto(fd, "unidade") ?? "un",
      estoque_minimo: numero(fd, "estoque_minimo"),
      custo_unitario: numero(fd, "custo_unitario"),
    };
    if (id) {
      const { error } = await supabase.from("produtos").update(dados).eq("id", id);
      if (error) throw error;
    } else {
      const inicial = numero(fd, "quantidade");
      const { data, error } = await supabase.from("produtos").insert(dados).select("id").single();
      if (error) throw error;
      if (inicial > 0) {
        const { error: erroInicial } = await supabase
          .from("estoque_movimentos")
          .insert({ produto_id: data.id, tipo: "entrada", quantidade: inicial, observacao: "Estoque inicial" });
        if (erroInicial) throw erroInicial;
      }
    }
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: id ? "Produto atualizado." : "Produto cadastrado." };
}

export async function movimentar(produtoId: string, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const tipo = texto(fd, "tipo");
    if (tipo !== "entrada" && tipo !== "saida" && tipo !== "ajuste") throw new ErroCampo("Escolha o tipo de movimento.");
    const quantidade = numero(fd, "quantidade");
    if (quantidade < 0 || (tipo !== "ajuste" && quantidade === 0)) throw new ErroCampo("Informe a quantidade.");
    if (tipo === "saida") {
      // Saída maior que o saldo deixava o estoque negativo.
      const { data: p } = await supabase.from("produtos").select("quantidade, unidade").eq("id", produtoId).single();
      const saldo = Number(p?.quantidade ?? 0);
      if (quantidade > saldo) {
        throw new ErroCampo(
          `Só tem ${saldo.toLocaleString("pt-BR")} ${p?.unidade ?? ""} em estoque. Confira a quantidade ou use "Contagem (ajuste)" para corrigir o saldo.`.replace("  ", " "),
        );
      }
    }
    const { error } = await supabase
      .from("estoque_movimentos")
      .insert({ produto_id: produtoId, tipo, quantidade, observacao: texto(fd, "observacao") });
    if (error) throw error;
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: "Estoque atualizado." };
}

export async function apagarProduto(id: string) {
  const { supabase } = await contexto();
  await supabase.from("produtos").delete().eq("id", id);
  revalidatePath("/painel", "layout");
}
