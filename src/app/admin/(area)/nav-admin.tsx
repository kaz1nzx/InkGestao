"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/admin", rotulo: "Contas" },
  { href: "/admin/financeiro", rotulo: "Financeiro" },
];

export function NavAdmin() {
  const pathname = usePathname();
  return (
    <ul className="flex gap-1">
      {ITENS.map((i) => {
        const on = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <li key={i.href}>
            <Link
              href={i.href}
              aria-current={on ? "page" : undefined}
              className={`relative flex h-12 items-center rounded-[4px] px-4 text-base ${
                on ? "bg-superficie font-semibold text-texto" : "text-suave hover:bg-superficie/60 hover:text-texto"
              }`}
            >
              {on && <span aria-hidden="true" className="absolute right-3 bottom-1.5 left-3 h-[3px] bg-tinta" />}
              {i.rotulo}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
