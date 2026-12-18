"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

const CHAVE = "inkgestao:menu-recolhido";
const EVENTO = "inkgestao:menu";

// Vale enquanto a página estiver aberta, mesmo se o navegador bloquear o armazenamento.
let escolha: boolean | null = null;

function ler(): boolean {
  if (escolha !== null) return escolha;
  try {
    return localStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}

function gravar(recolhido: boolean) {
  escolha = recolhido;
  try {
    localStorage.setItem(CHAVE, recolhido ? "1" : "0");
  } catch {}
  window.dispatchEvent(new Event(EVENTO));
}

// No servidor o menu sai sempre aberto.
const useRecolhido = () => useSyncExternalStore(assinar, ler, () => false);

/** Grade do painel: a primeira coluna estreita quando o menu lateral está recolhido. */
export function MolduraPainel({ children }: { children: ReactNode }) {
  const recolhido = useRecolhido();
  return (
    <div
      data-recolhido={recolhido ? "" : undefined}
      className={`group/menu lg:grid lg:min-h-screen print:!block ${recolhido ? "lg:grid-cols-[5rem_1fr]" : "lg:grid-cols-[17rem_1fr]"}`}
    >
      {children}
    </div>
  );
}

export function BotaoRecolher() {
  const recolhido = useRecolhido();
  const I = recolhido ? PanelLeftOpen : PanelLeftClose;
  const rotulo = recolhido ? "Abrir menu" : "Recolher menu";
  return (
    <button
      type="button"
      onClick={() => gravar(!recolhido)}
      title={rotulo}
      className="flex w-full items-center gap-3 rounded-[4px] px-3 py-2.5 text-base text-suave group-data-[recolhido]/menu:justify-center hover:bg-superficie/60 hover:text-texto"
    >
      <I className="size-5 shrink-0" strokeWidth={1.75} />
      <span className="group-data-[recolhido]/menu:sr-only">{rotulo}</span>
    </button>
  );
}
