import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { linkWhatsApp } from "@/lib/format";
import { DOCUMENTOS_ATUALIZADOS_EM, EMPRESA } from "@/lib/empresa";

export type Secao = { titulo: string; corpo: ReactNode };

/** Página de texto longo (Termos de uso e Política de privacidade). */
export function Documento({ titulo, resumo, secoes, outro }: { titulo: string; resumo: ReactNode; secoes: Secao[]; outro: { href: string; rotulo: string } }) {
  return (
    <>
      <header className="border-b border-borda">
        <div className="container-site flex h-16 items-center justify-between gap-6">
          <Logo altura={28} />
          <Link href="/login" className="btn-ghost">
            Entrar
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <h1 className="titulo text-5xl sm:text-6xl">{titulo}</h1>
        <p className="mt-4 text-suave">Última atualização: {DOCUMENTOS_ATUALIZADOS_EM}.</p>
        <div className="mt-8 rounded-card border-[1.5px] border-dashed border-tinta/60 p-5 text-lg leading-relaxed sm:p-6">{resumo}</div>

        {secoes.map((s, i) => (
          <section key={s.titulo} className="mt-12">
            <h2 className="text-2xl font-bold">
              {i + 1}. {s.titulo}
            </h2>
            <div className="mt-4 space-y-4 text-lg leading-relaxed text-suave [&_a]:font-medium [&_a]:text-tinta-clara [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:text-texto [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
              {s.corpo}
            </div>
          </section>
        ))}

        <nav aria-label="Outros documentos" className="mt-16 flex flex-wrap gap-x-8 border-t border-borda pt-6">
          <Link href={outro.href} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
            {outro.rotulo}
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
            Página inicial
          </Link>
        </nav>
      </main>
    </>
  );
}

/** Quem responde pelo site e como falar. */
export function Contato({ assunto }: { assunto: string }) {
  const zap = linkWhatsApp(EMPRESA.whatsapp, assunto);
  return (
    <ul>
      <li>Responsável: {EMPRESA.responsavel}</li>
      {EMPRESA.documento && <li>CPF ou CNPJ: {EMPRESA.documento}</li>}
      {EMPRESA.endereco && <li>Endereço: {EMPRESA.endereco}</li>}
      {EMPRESA.email && (
        <li>
          E-mail: <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a>
        </li>
      )}
      {zap && (
        <li>
          WhatsApp:{" "}
          <a href={zap} target="_blank" rel="noreferrer">
            {EMPRESA.whatsapp}
          </a>
        </li>
      )}
    </ul>
  );
}
