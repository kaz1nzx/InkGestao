"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarPlus, FileText, Menu, Plus, Receipt, UserPlus, X } from "lucide-react";
import { itemMenu, MENU_CONTA, MENU_GRUPOS, MENU_INICIO, type ItemNav } from "./menu";

function ativo(pathname: string, href: string) {
  return href === "/painel" ? pathname === "/painel" : pathname === href || pathname.startsWith(`${href}/`);
}

export function MenuLateral() {
  const pathname = usePathname();
  const item = (i: ItemNav, passo?: number) => {
    const on = ativo(pathname, i.href);
    const I = i.icone;
    return (
      <li key={i.href}>
        <Link
          href={i.href}
          title={`${i.rotulo}: ${i.descricao}`}
          aria-current={on ? "page" : undefined}
          className={`group relative flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-base group-data-[recolhido]/menu:justify-center ${
            on ? "bg-superficie font-semibold text-texto" : "text-suave hover:bg-superficie/60 hover:text-texto"
          }`}
        >
          {on && <span aria-hidden="true" className="absolute top-2 bottom-2 left-0 w-[3px] bg-tinta" />}
          <I className={`size-5 shrink-0 ${on ? "text-tinta-clara" : "text-fraco group-hover:text-suave"}`} strokeWidth={1.75} />
          <span className="flex-1 group-data-[recolhido]/menu:sr-only">{i.rotulo}</span>
          {passo && (
            <span
              aria-hidden="true"
              className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-sm font-semibold group-data-[recolhido]/menu:hidden ${
                on ? "border-tinta text-texto" : "border-borda text-fraco"
              }`}
            >
              {passo}
            </span>
          )}
          {passo && <span className="sr-only">, passo {passo}</span>}
        </Link>
      </li>
    );
  };
  return (
    <>
      <ul className="space-y-1">{item(MENU_INICIO)}</ul>
      {MENU_GRUPOS.map((g) => (
        <div key={g.titulo} className="mt-4">
          {/* recolhido: o título vira só uma linha separando os grupos */}
          <p className="px-3 pb-1.5 text-sm font-semibold text-fraco group-data-[recolhido]/menu:hidden">{g.titulo}</p>
          <hr aria-hidden="true" className="mx-3 mb-2 hidden border-borda group-data-[recolhido]/menu:block" />
          <ul className="space-y-1" aria-label={g.titulo}>
            {g.itens.map((i, n) => item(i, g.passos ? n + 1 : undefined))}
          </ul>
        </div>
      ))}
      <ul className="mt-auto space-y-1 border-t border-borda pt-4">{MENU_CONTA.map((i) => item(i))}</ul>
    </>
  );
}

// Na ordem do atendimento: cliente, orçamento, sessão.
const ATALHOS_RAPIDOS = [
  { rotulo: "Cadastrar cliente", href: "/painel/clientes/novo", icone: UserPlus },
  { rotulo: "Fazer orçamento", href: "/painel/orcamentos/novo", icone: FileText },
  { rotulo: "Marcar sessão", href: "/painel/agenda/nova", icone: CalendarPlus },
  { rotulo: "Lançar despesa", href: "/painel/financeiro#nova-despesa", icone: Receipt },
];

/** Barra inferior do celular, com um botão escrito para as ações mais comuns. */
export function BarraInferior() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Fecha o menu ao trocar de página (ajuste de estado durante a renderização, sem efeito).
  const [rota, setRota] = useState(pathname);
  if (rota !== pathname) {
    setRota(pathname);
    setAberto(false);
  }
  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("click", fechar);
    return () => document.removeEventListener("click", fechar);
  }, [aberto]);

  const itens: ItemNav[] = [
    MENU_INICIO,
    itemMenu("/painel/clientes"),
    itemMenu("/painel/agenda"),
    itemMenu("/painel/financeiro"),
    { rotulo: "Menu", href: "/painel/mais", icone: Menu },
  ];

  return (
    <div ref={ref} className="lg:hidden print:hidden">
      {aberto && (
        <div className="entrada fixed right-4 bottom-[10.5rem] z-50 w-64 overflow-hidden rounded-card border border-borda bg-superficie-2 shadow-2xl">
          <p className="border-b border-borda px-4 py-3 text-suave">O que você quer fazer?</p>
          {ATALHOS_RAPIDOS.map(({ rotulo, href, icone: I }) => (
            <Link key={href} href={href} className="flex items-center gap-3 px-4 py-3.5 text-[1.0625rem] font-medium hover:bg-superficie">
              <I className="size-5 text-tinta-clara" strokeWidth={1.75} />
              {rotulo}
            </Link>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        className={`fixed right-4 bottom-[6rem] z-40 flex h-14 items-center gap-2 rounded-full pr-6 pl-5 text-[1.0625rem] font-semibold shadow-lg shadow-black/40 transition-colors ${
          aberto ? "bg-superficie-2 text-texto ring-1 ring-borda" : "bg-tinta text-preto"
        }`}
      >
        {aberto ? <X className="size-5" /> : <Plus className="size-5" />}
        {aberto ? "Fechar" : "Adicionar"}
      </button>
      <nav
        aria-label="Sistema"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-preto/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <ul className="grid grid-cols-5">
          {itens.map((i) => {
            const on = i.href === "/painel/mais" ? pathname === "/painel/mais" : ativo(pathname, i.href);
            const I = i.icone;
            return (
              <li key={i.href}>
                <Link
                  href={i.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex flex-col items-center gap-1 pt-3 pb-2.5 text-sm ${on ? "font-semibold text-texto" : "text-suave"}`}
                >
                  {on && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[3px] bg-tinta" />}
                  <I className={`size-6 ${on ? "text-tinta-clara" : ""}`} strokeWidth={1.75} />
                  {i.rotulo}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
