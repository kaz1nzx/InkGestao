import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { limitesDoMes, mesValido } from "@/lib/app";
import { CATEGORIAS_DESPESA, FORMAS_PAGAMENTO } from "@/lib/format";

// CSV do mês para o contador: recebimentos e despesas numa planilha só.
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return new Response("Não autorizado", { status: 401 });

  const mes = request.nextUrl.searchParams.get("mes") ?? "";
  if (!mesValido(mes)) return new Response("Mês inválido", { status: 400 });
  const { primeiro, ultimo } = limitesDoMes(`${mes}-01`);

  const [{ data: pagamentos }, { data: despesas }] = await Promise.all([
    supabase
      .from("pagamentos")
      .select("valor, tipo, forma, pago_em, agendamentos(clientes(nome))")
      .gte("pago_em", primeiro)
      .lte("pago_em", ultimo)
      .order("pago_em"),
    supabase.from("despesas").select("descricao, categoria, valor, data, paga").gte("data", primeiro).lte("data", ultimo).order("data"),
  ]);

  // Texto que começa com = + - @ vira fórmula no Excel: o apóstrofo faz a planilha mostrar como texto.
  const cel = (v: string | number) => {
    const t = typeof v === "string" && (/^[=+@\t\r]/.test(v) || /^-(?![\d,.]+$)/.test(v)) ? `'${v}` : String(v);
    return `"${t.replace(/"/g, '""')}"`;
  };
  const num = (v: number) => Number(v).toFixed(2).replace(".", ",");
  const linhas = [
    ["Data", "Tipo", "Descrição", "Categoria/Forma", "Valor", "Situação"].map(cel).join(";"),
    ...(pagamentos ?? []).map((p) =>
      [
        p.pago_em,
        "Receita",
        `${p.tipo === "sinal" ? "Sinal" : "Sessão"} - ${p.agendamentos?.clientes?.nome ?? ""}`,
        FORMAS_PAGAMENTO[(p.forma ?? "outro") as keyof typeof FORMAS_PAGAMENTO] ?? p.forma,
        num(p.valor),
        "Recebido",
      ].map(cel).join(";"),
    ),
    ...(despesas ?? []).map((d) =>
      [
        d.data,
        "Despesa",
        d.descricao,
        CATEGORIAS_DESPESA[d.categoria as keyof typeof CATEGORIAS_DESPESA] ?? d.categoria,
        num(-d.valor),
        d.paga ? "Paga" : "A pagar",
      ].map(cel).join(";"),
    ),
  ];

  // BOM para o Excel abrir os acentos corretamente
  return new Response("﻿" + linhas.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inkgestao-financeiro-${mes}.csv"`,
    },
  });
}
