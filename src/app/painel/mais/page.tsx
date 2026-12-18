import Link from "next/link";
import { ChevronRight, LogOut } from "lucide-react";
import { MENU_CONTA, MENU_GRUPOS, MENU_INICIO, type GrupoNav } from "@/components/app/menu";
import { Cabecalho, Pagina } from "@/components/ui/pagina";
import { sair } from "@/app/auth/actions";
import { BotaoTutorial } from "@/components/app/tutorial";

export const metadata = { title: "Menu | inkgestao" };

// Menu completo para o celular: as áreas na ordem do trabalho, cada uma com uma frase dizendo o que fazer lá.
export default function MaisPage() {
  const grupos: GrupoNav[] = [
    { titulo: "Início", descricao: "", itens: [MENU_INICIO] },
    ...MENU_GRUPOS,
    { titulo: "Sua conta", descricao: "", itens: MENU_CONTA },
  ];
  return (
    <Pagina estreita>
      <Cabecalho
        titulo="Menu"
        descricao="As áreas estão na ordem do trabalho: primeiro o atendimento do cliente, depois o dinheiro e, por último, os cadastros do estúdio."
      />
      <div className="space-y-8">
        {grupos.map((g, gi) => (
          <section key={g.titulo} aria-labelledby={`grupo-${gi}`}>
            {/* "Início" é um item só: o título repetiria o nome */}
            <h2 id={`grupo-${gi}`} className={g.itens.length === 1 && g.itens[0].rotulo === g.titulo ? "sr-only" : "text-lg font-semibold"}>
              {g.titulo}
            </h2>
            {g.descricao && <p className="mt-0.5 text-suave">{g.descricao}</p>}
            <ol className="mt-3 divide-y divide-borda overflow-hidden rounded-card border border-borda bg-superficie">
              {g.itens.map(({ href, rotulo, descricao, icone: I }, n) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-4 px-4 py-4 hover:bg-superficie-2">
                    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-[4px] border border-tinta/40">
                      <I className="size-5 text-tinta-clara" strokeWidth={1.75} />
                      {g.passos && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-2 -left-2 flex size-6 items-center justify-center rounded-full bg-tinta text-sm font-bold text-preto"
                        >
                          {n + 1}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[1.0625rem] font-semibold">
                        {g.passos && <span className="sr-only">Passo {n + 1}: </span>}
                        {rotulo}
                      </span>
                      {descricao && <span className="block text-suave">{descricao}</span>}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-fraco" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <BotaoTutorial className="btn-secondary w-full" />
        <form action={sair}>
          <button className="btn-secondary w-full">
            <LogOut className="size-5" /> Sair da conta
          </button>
        </form>
      </div>
    </Pagina>
  );
}
