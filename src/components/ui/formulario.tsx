"use client";

import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { EstadoAcao } from "@/lib/app";

type Acao = (estado: EstadoAcao, formData: FormData) => Promise<EstadoAcao>;

/** Formulário com Server Action, mensagem de erro/sucesso e botão com estado de envio. */
export function Formulario({
  acao,
  children,
  botao = "Salvar",
  extra,
  className,
  compacto,
  limpar,
}: {
  acao: Acao;
  children: ReactNode;
  botao?: string;
  extra?: ReactNode;
  className?: string;
  compacto?: boolean;
  /** Limpa os campos depois de salvar com sucesso (formulários de cadastro). */
  limpar?: boolean;
}) {
  const [estado, formAction, enviando] = useActionState(acao, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (limpar && estado.ok) ref.current?.reset();
  }, [estado, limpar]);
  return (
    <form
      ref={ref}
      className={className ?? "space-y-4"}
      // Envio manual: com <form action>, o React 19 limpa os campos após cada envio,
      // e a pessoa perderia o que digitou quando a ação devolve um erro.
      onSubmit={(e) => {
        e.preventDefault();
        if (enviando) return;
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      data-enviando={enviando || undefined}
    >
      {children}
      {estado.erro && (
        <p role="alert" className="rounded-md border border-erro/30 bg-erro/10 px-3.5 py-2.5 text-sm text-red-300">
          {estado.erro}
        </p>
      )}
      {estado.ok && (
        <p role="status" className="rounded-md border border-sucesso/30 bg-sucesso/10 px-3.5 py-2.5 text-sm text-green-300">
          {estado.ok}
        </p>
      )}
      <div className={`flex flex-wrap items-center gap-2 ${compacto ? "" : "pt-2"}`}>
        <button type="submit" disabled={enviando} className="btn-primary">
          {enviando ? "Salvando…" : botao}
        </button>
        {extra}
      </div>
    </form>
  );
}

export function BotaoEnviar({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className ?? "btn-primary"}>
      {pending ? "Salvando…" : children}
    </button>
  );
}

/** Botão que pede confirmação antes de rodar uma Server Action (apagar, cancelar…). */
export function BotaoConfirmar({
  acao,
  pergunta,
  children,
  className,
}: {
  acao: () => Promise<void>;
  pergunta: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <form
      action={acao}
      onSubmit={(e) => {
        if (!confirm(pergunta)) e.preventDefault();
      }}
    >
      <button type="submit" className={className ?? "btn-ghost text-erro hover:text-erro"}>
        {children}
      </button>
    </form>
  );
}
