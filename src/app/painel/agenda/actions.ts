"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  contexto,
  ErroCampo,
  hojeSP,
  localParaISO,
  marcado,
  mensagemErro,
  numero,
  texto,
  textoObrigatorio,
  type EstadoAcao,
} from "@/lib/app";
import { formatarDataHora } from "@/lib/format";
import type { Enums } from "@/lib/database.types";

export async function salvarSessao(id: string | null, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  let sessaoId = id;
  try {
    const cliente_id = textoObrigatorio(fd, "cliente_id", "o cliente");
    const data = textoObrigatorio(fd, "data", "a data");
    const hora = textoObrigatorio(fd, "hora", "o horário");
    const duracao = Math.round(numero(fd, "duracao", 60));
    if (duracao <= 0) throw new ErroCampo("A duração precisa ser maior que zero.");

    const inicio = localParaISO(`${data}T${hora}`);
    const fim = new Date(new Date(inicio).getTime() + duracao * 60_000).toISOString();
    const profissional_id = texto(fd, "profissional_id");
    const valor_total = numero(fd, "valor_total");
    const valor_sinal = numero(fd, "valor_sinal");
    if (valor_sinal > valor_total) throw new ErroCampo("O sinal não pode ser maior que o valor total.");

    // Conflito: mesmo tatuador (ou, sem tatuador definido, qualquer sessão) no mesmo horário
    if (!marcado(fd, "encaixe")) {
      let q = supabase
        .from("agendamentos_detalhados")
        .select("id, inicio, cliente_nome, profissional_nome")
        .in("status", ["agendado", "confirmado"])
        .lt("inicio", fim)
        .gt("fim", inicio)
        .limit(1);
      if (profissional_id) q = q.eq("profissional_id", profissional_id);
      if (id) q = q.neq("id", id);
      const { data: conflito } = await q;
      if (conflito?.length) {
        const c = conflito[0];
        throw new ErroCampo(
          `Conflito de horário: ${c.cliente_nome} já está marcado(a) ${formatarDataHora(c.inicio)}` +
            `${c.profissional_nome ? ` com ${c.profissional_nome}` : ""}. Mude o horário ou marque "É um encaixe".`,
        );
      }
    }

    const dados = {
      cliente_id,
      servico_id: texto(fd, "servico_id"),
      profissional_id,
      orcamento_id: texto(fd, "orcamento_id"),
      inicio,
      fim,
      valor_total,
      valor_sinal,
      observacoes: texto(fd, "observacoes"),
    };

    if (id) {
      const { error } = await supabase.from("agendamentos").update(dados).eq("id", id);
      if (error) throw error;
      // Sinal zerado (ou já coberto pelo que foi pago) não pode deixar a sessão presa em "Aguardando sinal".
      const { data: s } = await supabase
        .from("agendamentos_detalhados")
        .select("status, sinal_quitado")
        .eq("id", id)
        .single();
      if (s?.status === "agendado" && (valor_sinal === 0 || s.sinal_quitado)) {
        await supabase.from("agendamentos").update({ status: "confirmado" }).eq("id", id);
      }
    } else {
      // Sem sinal combinado, a sessão já nasce confirmada.
      const { data: nova, error } = await supabase
        .from("agendamentos")
        .insert({ ...dados, status: valor_sinal > 0 ? "agendado" : "confirmado" })
        .select("id")
        .single();
      if (error) throw error;
      sessaoId = nova.id;
      if (dados.orcamento_id) {
        await supabase.from("orcamentos").update({ status: "agendado" }).eq("id", dados.orcamento_id);
      }
    }
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  redirect(`/painel/agenda/${sessaoId}`);
}

export async function mudarStatus(id: string, status: Enums<"status_agendamento">) {
  const { supabase } = await contexto();
  await supabase.from("agendamentos").update({ status }).eq("id", id);
  revalidatePath("/painel", "layout");
}

export async function registrarPagamento(id: string, _: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const { supabase } = await contexto();
  try {
    const valor = numero(fd, "valor");
    if (valor <= 0) throw new ErroCampo("Informe um valor maior que zero.");
    const tipo = texto(fd, "tipo") === "sinal" ? "sinal" : "sessao";
    const { error } = await supabase.from("pagamentos").insert({
      agendamento_id: id,
      valor,
      tipo,
      forma: texto(fd, "forma") ?? "pix",
      pago_em: texto(fd, "pago_em") ?? hojeSP(),
      observacoes: texto(fd, "observacoes"),
    });
    if (error) throw error;

    // Sinal quitado confirma a sessão automaticamente
    const { data: s } = await supabase
      .from("agendamentos_detalhados")
      .select("status, sinal_quitado")
      .eq("id", id)
      .single();
    if (s?.status === "agendado" && s.sinal_quitado) {
      await supabase.from("agendamentos").update({ status: "confirmado" }).eq("id", id);
    }
  } catch (e) {
    return { erro: mensagemErro(e) };
  }
  revalidatePath("/painel", "layout");
  return { ok: "Pagamento registrado." };
}

export async function apagarPagamento(sessaoId: string, pagamentoId: string) {
  const { supabase } = await contexto();
  await supabase.from("pagamentos").delete().eq("id", pagamentoId);
  revalidatePath("/painel", "layout");
  redirect(`/painel/agenda/${sessaoId}`);
}

export async function apagarSessao(id: string) {
  const { supabase } = await contexto();
  await supabase.from("agendamentos").delete().eq("id", id);
  revalidatePath("/painel", "layout");
  redirect("/painel/agenda");
}
