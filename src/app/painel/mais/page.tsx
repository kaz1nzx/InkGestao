import Link from "next/link";
import { ChevronRight, LogOut } from "lucide-react";
import { MENU_CONTA, MENU_PRINCIPAL } from "@/components/app/menu";
import { Cabecalho, Pagina } from "@/components/ui/pagina";
import { sair } from "@/app/auth/actions";

export const metadata = { title: "Menu | inkgestao" };

// Menu completo para o celular: todas as áreas, cada uma com uma frase dizendo o que tem lá.
export default function MaisPage() {
  const grupos = [
    { titulo: "Estúdio", itens: MENU_PRINCIPAL },
    { titulo: "Sua conta", itens: MENU_CONTA },
  ];
  return (
    <Pagina estreita>
      <Cabecalho titulo="Menu" descricao="Todas as áreas do sistema. Toque em uma para abrir." />
      <div className="space-y-8">
        {grupos.map((g) => (
          <section key={g.titulo} aria-labelledby={`grupo-${g.titulo}`}>
            <h2 id={`grupo-${g.titulo}`} className="mb-3 text-lg font-semibold">
              {g.titulo}
            </h2>
            <ul className="divide-y divide-borda overflow-hidden rounded-card border border-borda bg-superficie">
              {g.itens.map(({ href, rotulo, descricao, icone: I }) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-4 px-4 py-4 hover:bg-superficie-2">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-[4px] border border-tinta/40">
                      <I className="size-5 text-tinta-clara" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[1.0625rem] font-semibold">{rotulo}</span>
                      {descricao && <span className="block text-suave">{descricao}</span>}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-fraco" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <form action={sair}>
          <button className="btn-secondary w-full">
            <LogOut className="size-5" /> Sair da conta
          </button>
        </form>
      </div>
    </Pagina>
  );
}
