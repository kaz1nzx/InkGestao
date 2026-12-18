import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { sair } from "@/app/auth/actions";
import { BarraInferior, MenuLateral } from "@/components/app/navegacao";

export default function PainelLayout({ children }: LayoutProps<"/painel">) {
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[17rem_1fr] print:!block">
      <aside className="hidden border-r print:!hidden border-borda bg-preto lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="px-6 pt-6 pb-7">
          <Logo href="/painel" altura={26} />
        </div>
        <nav aria-label="Sistema" className="flex flex-1 flex-col overflow-y-auto px-3 pb-3">
          <Suspense fallback={<div className="flex-1" />}>
            <MenuLateral />
          </Suspense>
          <form action={sair} className="mt-0.5">
            <button className="flex w-full items-center gap-3 rounded-[4px] px-3 py-2.5 text-base text-suave hover:bg-superficie/60 hover:text-texto">
              <LogOut className="size-5" strokeWidth={1.75} />
              Sair da conta
            </button>
          </form>
        </nav>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 print:hidden items-center justify-between border-b border-borda bg-fundo/90 px-4 backdrop-blur-md lg:hidden">
        <Logo href="/painel" altura={24} />
      </header>

      <div className="min-w-0">{children}</div>

      <Suspense>
        <BarraInferior />
      </Suspense>
    </div>
  );
}
