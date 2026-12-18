import { Suspense } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { Icone, Logo } from "@/components/brand/logo";
import { BotaoRecolher, MolduraPainel } from "@/components/app/menu-recolhivel";
import { sair } from "@/app/auth/actions";
import { BarraInferior, MenuLateral } from "@/components/app/navegacao";
import { BotaoTutorial } from "@/components/app/tutorial";
import { TutorialInicial } from "@/components/app/tutorial-inicial";

export default function PainelLayout({ children }: LayoutProps<"/painel">) {
  return (
    <MolduraPainel>
      <aside className="hidden border-r print:!hidden border-borda bg-preto lg:sticky lg:top-0 lg:z-40 lg:flex lg:h-screen lg:flex-col">
        <div className="px-6 pt-6 pb-7 group-data-[recolhido]/menu:flex group-data-[recolhido]/menu:justify-center group-data-[recolhido]/menu:px-0">
          <Logo href="/painel" altura={26} className="group-data-[recolhido]/menu:hidden" />
          {/* recolhido: só o símbolo, para a marca continuar à vista */}
          <Link href="/painel" aria-label="inkgestao, página inicial" className="hidden group-data-[recolhido]/menu:block">
            <Icone tamanho={34} />
          </Link>
        </div>
        <nav aria-label="Sistema" className="flex flex-1 flex-col overflow-y-auto px-3 pb-3">
          <Suspense fallback={<div className="flex-1" />}>
            <MenuLateral />
          </Suspense>
          <BotaoTutorial className="mt-0.5 flex w-full items-center gap-3 rounded-[4px] px-3 py-2.5 text-base text-suave hover:bg-superficie/60 hover:text-texto" />
          <form action={sair} className="mt-0.5">
            <button
              title="Sair da conta"
              className="flex w-full items-center gap-3 rounded-[4px] px-3 py-2.5 text-base text-suave group-data-[recolhido]/menu:justify-center hover:bg-superficie/60 hover:text-texto"
            >
              <LogOut className="size-5 shrink-0" strokeWidth={1.75} />
              <span className="group-data-[recolhido]/menu:sr-only">Sair da conta</span>
            </button>
          </form>
        </nav>
        <BotaoRecolher />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 print:hidden items-center justify-between border-b border-borda bg-fundo/90 px-4 backdrop-blur-md lg:hidden">
        <Logo href="/painel" altura={24} />
      </header>

      <div className="min-w-0">{children}</div>

      <Suspense>
        <BarraInferior />
      </Suspense>

      <Suspense>
        <TutorialInicial />
      </Suspense>
    </MolduraPainel>
  );
}
