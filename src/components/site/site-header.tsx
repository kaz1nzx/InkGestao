"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const LINKS = [
  { href: "#dia", rotulo: "Um dia no estúdio" },
  { href: "#indice", rotulo: "O que tem dentro" },
  { href: "#plano", rotulo: "Preço" },
  { href: "#faq", rotulo: "Dúvidas" },
];

export function SiteHeader() {
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        rolou || aberto ? "border-borda bg-fundo/90 backdrop-blur-md" : "border-transparent"
      }`}
    >
      <div className="container-site flex h-16 items-center justify-between gap-6">
        <Logo altura={30} prioridade />

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm text-suave">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition-colors hover:text-texto">
                  {l.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className="btn-ghost">
            Entrar
          </Link>
          <Link href="/cadastro" className="btn-primary h-9 rounded-[4px] px-4 text-sm">
            Começar teste grátis
          </Link>
        </div>

        <button
          type="button"
          className="btn-ghost -mr-2 md:hidden"
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {aberto && (
        <nav id="menu-mobile" aria-label="Principal" className="border-t border-borda md:hidden">
          <ul className="container-site space-y-1 py-4">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setAberto(false)}
                  className="block rounded-lg px-2 py-2.5 text-suave hover:bg-superficie hover:text-texto"
                >
                  {l.rotulo}
                </a>
              </li>
            ))}
            <li className="grid grid-cols-2 gap-2 pt-3">
              <Link href="/login" className="btn-secondary">
                Entrar
              </Link>
              <Link href="/cadastro" className="btn-primary">
                Começar teste grátis
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
