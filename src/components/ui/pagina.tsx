import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export function Pagina({ children, estreita }: { children: ReactNode; estreita?: boolean }) {
  return (
    <div className={`entrada-pagina mx-auto w-full px-5 pt-6 pb-44 sm:px-8 sm:pt-10 lg:px-10 lg:pb-14 ${estreita ? "max-w-3xl" : "max-w-[88rem]"}`}>
      {children}
    </div>
  );
}

/** Título da página em letreiro, apoiado numa linha de stencil. */
export function Cabecalho({
  titulo,
  sobre,
  descricao,
  acoes,
  voltar,
}: {
  titulo: string;
  /** Contexto curto (ex.: a semana exibida). Aparece como texto comum, não como etiqueta. */
  sobre?: string;
  descricao?: ReactNode;
  acoes?: ReactNode;
  voltar?: { href: string; rotulo: string };
}) {
  return (
    <header className="linha-stencil mb-8 pb-6 sm:mb-10">
      {voltar && (
        <Link href={voltar.href} className="mb-5 inline-flex h-11 items-center gap-1.5 rounded-[4px] border border-borda pr-4 pl-2.5 font-medium text-texto hover:border-tinta hover:bg-tinta/10">
          <ChevronLeft className="size-5" />
          {voltar.rotulo === "Voltar" ? "Voltar" : `Voltar para ${voltar.rotulo}`}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="titulo-app text-[2rem] sm:text-[2.5rem]">{titulo}</h1>
          {(sobre || descricao) && (
            <div className="mt-2 max-w-3xl text-lg leading-relaxed text-suave">
              {sobre}
              {sobre && descricao ? ". " : ""}
              {descricao}
            </div>
          )}
        </div>
        {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
      </div>
    </header>
  );
}

/** Tela vazia: diz o que falta e oferece o próximo passo. */
export function Vazio({
  icone: I,
  titulo,
  texto,
  acao,
}: {
  icone: LucideIcon;
  titulo: string;
  texto: string;
  acao?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-card border-[1.5px] border-dashed border-tinta/40 px-6 py-14 text-center sm:py-16">
      <span className="flex size-16 items-center justify-center rounded-full border-[1.5px] border-dashed border-tinta/60">
        <I className="size-7 text-tinta-clara" strokeWidth={1.5} />
      </span>
      <p className="titulo-app mt-5 text-2xl">{titulo}</p>
      <p className="mt-2 max-w-md leading-relaxed text-suave">{texto}</p>
      {acao && <div className="mt-6">{acao}</div>}
    </div>
  );
}

export function Painel({
  titulo,
  acao,
  children,
  semPadding,
  className,
  id,
}: {
  id?: string;
  titulo?: string;
  acao?: ReactNode;
  children: ReactNode;
  semPadding?: boolean;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-24 rounded-card border border-borda bg-superficie ${className ?? ""}`}>
      {titulo && (
        <div className="flex items-baseline justify-between gap-3 border-b border-borda px-5 pt-3.5 pb-3">
          <h2 className="titulo-app text-xl">{titulo}</h2>
          {acao}
        </div>
      )}
      <div className={semPadding ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/** Número do livro-caixa: rótulo, valor e um traço à esquerda (branco quando é o principal). */
export function Indicador({ rotulo, valor, detalhe, destaque }: { rotulo: string; valor: string; detalhe?: string; destaque?: boolean }) {
  return (
    <div className={`border-l-2 py-1 pl-4 ${destaque ? "border-tinta" : "border-borda"}`}>
      <p className="text-suave">{rotulo}</p>
      <p className={`mt-1 text-[1.375rem] font-bold whitespace-nowrap sm:text-2xl ${destaque ? "text-tinta-clara" : ""}`}>{valor}</p>
      {detalhe && <p className="mt-0.5 text-sm text-fraco">{detalhe}</p>}
    </div>
  );
}

export function Status({ cor, children }: { cor: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-texto">
      <span className={`size-2.5 shrink-0 rounded-full ${cor}`} />
      {children}
    </span>
  );
}

export function Carregando() {
  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 pt-6 sm:px-8 sm:pt-10 lg:px-10" aria-busy="true" aria-label="Carregando">
      <div className="esqueleto mb-3 h-11 w-60 rounded-[4px]" />
      <div className="esqueleto mb-10 h-4 w-80 max-w-full rounded-[4px]" />
      <div className="mb-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="esqueleto h-16 rounded-[4px]" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="esqueleto h-72 rounded-card" />
        <div className="esqueleto h-72 rounded-card" />
      </div>
    </div>
  );
}

/** Navegação entre períodos (semana/mês) via query string. */
export function Navegador({ anterior, proximo, rotulo, hoje }: { anterior: string; proximo: string; rotulo: string; hoje?: string }) {
  return (
    <div className="flex items-center gap-1">
      <Link href={anterior} className="btn-secondary size-12 px-0" aria-label="Período anterior" title="Período anterior">
        <ChevronLeft className="size-5" />
      </Link>
      <span className="min-w-40 px-2 text-center text-lg font-semibold">{rotulo}</span>
      <Link href={proximo} className="btn-secondary size-12 px-0" aria-label="Próximo período" title="Próximo período">
        <ChevronRight className="size-5" />
      </Link>
      {hoje && (
        <Link href={hoje} className="btn-secondary ml-1">
          Hoje
        </Link>
      )}
    </div>
  );
}

/**
 * Botão visível dentro de um <summary> (o <details> precisa da classe "group/abre").
 * Diz em texto o que acontece: "Editar" fechado, "Fechar" aberto.
 */
export function RotuloAbrir({ abrir = "Editar" }: { abrir?: string }) {
  return (
    <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[4px] border border-tinta/60 px-3.5 font-medium text-texto group-hover/abre:border-tinta group-hover/abre:bg-tinta/10">
      <span className="group-open/abre:hidden">{abrir}</span>
      <span className="hidden group-open/abre:inline">Fechar</span>
      <ChevronDown className="size-4 transition-transform group-open/abre:rotate-180" aria-hidden="true" />
    </span>
  );
}
