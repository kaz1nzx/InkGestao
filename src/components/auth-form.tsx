"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { EstadoForm } from "@/app/auth/actions";
import { Logo } from "@/components/brand/logo";
import { Ficha } from "@/components/site/ficha";
import { InputTelefone } from "@/components/ui/input-telefone";

type Campo = {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  dica?: string;
  minLength?: number;
};

type Props = {
  titulo: string;
  subtitulo: string;
  campos: Campo[];
  botao: string;
  acao: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  rodape: { texto: string; link: string; rotulo: string };
};

export function AuthForm({ titulo, subtitulo, campos, botao, acao, rodape }: Props) {
  const [estado, formAction, enviando] = useActionState(acao, {});

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(0,34rem)]">
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <Logo altura={28} />

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="titulo text-5xl">{titulo}</h1>
          <p className="mt-2 text-suave">{subtitulo}</p>

          <form action={formAction} className="mt-8 space-y-4" noValidate={false}>
            {campos.map((c) => (
              <label key={c.name} className="block">
                <span className="mb-1.5 block text-sm font-medium">
                  {c.label}
                  {!c.required && <span className="font-normal text-fraco"> (opcional)</span>}
                </span>
                {c.type === "tel" ? (
                  <InputTelefone name={c.name} required={c.required} placeholder={c.placeholder} autoComplete={c.autoComplete} />
                ) : (
                  <input
                    name={c.name}
                    type={c.type ?? "text"}
                    required={c.required}
                    autoComplete={c.autoComplete}
                    placeholder={c.placeholder}
                    minLength={c.minLength}
                    className="input"
                  />
                )}
                {c.dica && <span className="mt-1.5 block text-sm text-fraco">{c.dica}</span>}
              </label>
            ))}

            {estado.erro && (
              <p role="alert" className="rounded-[4px] border border-erro/30 bg-erro/10 px-3.5 py-2.5 text-sm text-red-300">
                {estado.erro}
              </p>
            )}
            {estado.mensagem && (
              <p role="status" className="rounded-[4px] border border-sucesso/30 bg-sucesso/10 px-3.5 py-2.5 text-sm text-green-300">
                {estado.mensagem}
              </p>
            )}

            <button type="submit" disabled={enviando} className="btn-primary mt-2 w-full">
              {enviando ? "Aguarde…" : botao}
            </button>
          </form>

          <p className="mt-8 text-sm text-suave">
            {rodape.texto}{" "}
            <Link href={rodape.link} className="font-medium text-tinta-clara hover:underline">
              {rodape.rotulo}
            </Link>
          </p>
        </div>
      </main>

      <aside className="relative hidden flex-col justify-between overflow-hidden border-l border-borda bg-preto p-12 lg:flex">
        <p className="titulo text-5xl">
          Você tatua.
          <br />
          A gente anota o resto.
        </p>
        <div className="pb-16">
          <Ficha />
        </div>
        <p className="text-sm text-fraco">Um produto Duka Devs</p>
      </aside>
    </div>
  );
}
