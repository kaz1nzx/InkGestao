import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { sairAdmin } from "@/app/auth/actions";
import { NavAdmin } from "./nav-admin";

export const metadata = { title: "Administração | inkgestao", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-borda bg-preto/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[88rem] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Logo href="/admin" altura={24} />
            <span className="rounded-[4px] border border-borda px-2 py-0.5 text-sm text-suave">Administração</span>
          </div>
          <nav aria-label="Administração" className="flex-1">
            <Suspense fallback={<div className="h-12" />}>
              <NavAdmin />
            </Suspense>
          </nav>
          <form action={sairAdmin}>
            <button className="btn-ghost">
              <LogOut className="size-5" strokeWidth={1.75} />
              Sair
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}
