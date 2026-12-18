"use client";

import Link from "next/link";
import { startTransition, useOptimistic, useState } from "react";
import type { Enums } from "@/lib/database.types";
import { formatarMoeda, ROTULO_ORCAMENTO } from "@/lib/format";
import { mudarEtapa } from "./actions";

type Etapa = Enums<"status_orcamento">;

export type CartaoFunil = {
  id: string;
  cliente: string;
  ideia: string;
  valor: number;
  status: Etapa;
  profissional: { nome: string; cor: string } | null;
  /** Data de validade formatada, só quando o orçamento já venceu. */
  venceuEm: string | null;
};

const FUNIL: Etapa[] = ["novo", "analise", "enviado", "aprovado", "agendado"];

/** O que o botão do cartão faz em cada etapa: vai para a próxima, ou conclui quando já está agendado. */
const PROXIMA: Record<string, { para: Etapa; rotulo: string }> = {
  novo: { para: "analise", rotulo: "Passar para Em análise" },
  analise: { para: "enviado", rotulo: "Passar para Orçamento enviado" },
  enviado: { para: "aprovado", rotulo: "Passar para Aprovado" },
  aprovado: { para: "agendado", rotulo: "Passar para Agendado" },
  agendado: { para: "concluido", rotulo: "Marcar como concluído" },
};

/** Funil em colunas: arraste o cartão para outra coluna, ou use os botões do cartão. */
export function Funil({ cartoes }: { cartoes: CartaoFunil[] }) {
  // O cartão muda de coluna na hora; o servidor confirma em seguida.
  const [lista, mover] = useOptimistic(cartoes, (atual, acao: { id: string; para: Etapa }) =>
    atual.map((c) => (c.id === acao.id ? { ...c, status: acao.para } : c)),
  );
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<Etapa | null>(null);

  function levar(id: string, para: Etapa) {
    const atual = lista.find((c) => c.id === id);
    if (!atual || atual.status === para) return;
    startTransition(async () => {
      mover({ id, para });
      await mudarEtapa(id, para);
    });
  }

  function alvo(etapa: Etapa) {
    return {
      onDragOver: (e: React.DragEvent) => {
        if (!arrastando) return;
        e.preventDefault();
        setSobre(etapa);
      },
      onDragLeave: (e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSobre((s) => (s === etapa ? null : s));
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain") || arrastando;
        setSobre(null);
        setArrastando(null);
        if (id) levar(id, etapa);
      },
    };
  }

  return (
    <>
      <p className="mb-3 hidden text-suave lg:block">Arraste o cartão para outra coluna para mudar a etapa.</p>
      <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8">
        <div className="grid min-w-[64rem] grid-cols-5 gap-3">
          {FUNIL.map((etapa) => {
            const cards = lista.filter((o) => o.status === etapa);
            const destacada = sobre === etapa && arrastando !== null;
            return (
              <section
                key={etapa}
                aria-label={ROTULO_ORCAMENTO[etapa]}
                {...alvo(etapa)}
                className={`flex min-h-48 flex-col rounded-card border-[1.5px] p-2 transition-colors ${
                  destacada ? "border-tinta bg-tinta/10" : "border-transparent bg-superficie/60"
                }`}
              >
                <header className="flex items-center justify-between px-2 pt-1 pb-3">
                  <h2 className="text-sm font-medium">{ROTULO_ORCAMENTO[etapa]}</h2>
                  <span className="text-xs text-fraco">{cards.length}</span>
                </header>
                <ul className="space-y-2">
                  {cards.map((o) => (
                    <li
                      key={o.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", o.id);
                        e.dataTransfer.effectAllowed = "move";
                        setArrastando(o.id);
                      }}
                      onDragEnd={() => {
                        setArrastando(null);
                        setSobre(null);
                      }}
                      className={`cursor-grab active:cursor-grabbing ${arrastando === o.id ? "opacity-40" : ""}`}
                    >
                      <Link
                        href={`/painel/orcamentos/${o.id}`}
                        draggable={false}
                        className="block rounded-md border border-borda bg-fundo p-3 transition-colors hover:border-fraco"
                      >
                        <p className="truncate text-sm font-medium">{o.cliente}</p>
                        <p className="mt-0.5 line-clamp-2 text-sm text-suave">{o.ideia}</p>
                        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium tabular-nums">{o.valor > 0 ? formatarMoeda(o.valor) : "sem valor"}</span>
                          {o.profissional && (
                            <span className="inline-flex items-center gap-1 truncate text-fraco">
                              <span className="size-1.5 rounded-full" style={{ background: o.profissional.cor }} />
                              {o.profissional.nome}
                            </span>
                          )}
                        </div>
                        {o.venceuEm && <p className="mt-2 text-xs text-alerta">Venceu em {o.venceuEm}</p>}
                      </Link>
                      <div className="mt-1.5 grid gap-1.5">
                        <button
                          type="button"
                          onClick={() => levar(o.id, PROXIMA[etapa].para)}
                          className="btn-secondary h-auto min-h-11 w-full px-2 py-2 text-center text-sm leading-tight"
                        >
                          {PROXIMA[etapa].rotulo}
                        </button>
                        {etapa !== "agendado" && (
                          <button
                            type="button"
                            onClick={() => levar(o.id, "perdido")}
                            className="h-10 rounded-[4px] text-sm text-suave hover:text-erro"
                          >
                            Cliente desistiu (perdido)
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {/* Só aparece enquanto arrasta: soltar aqui tira o cartão do funil */}
      {arrastando && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(["concluido", "perdido"] as const).map((etapa) => (
            <div
              key={etapa}
              {...alvo(etapa)}
              className={`flex min-h-20 items-center justify-center rounded-card border-[1.5px] border-dashed px-4 text-center text-lg font-medium transition-colors ${
                sobre === etapa ? "border-tinta bg-tinta/10" : "border-borda text-suave"
              }`}
            >
              {etapa === "concluido" ? "Solte aqui para marcar como concluído" : "Solte aqui se o cliente desistiu (perdido)"}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
