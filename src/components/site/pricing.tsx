"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import { formatarMoeda } from "@/lib/format";

const ORDEM: Ciclo[] = ["mensal", "semestral", "anual"];

export function Pricing() {
  const [ciclo, setCiclo] = useState<Ciclo>("anual");
  const c = PLANO_PRO.ciclos[ciclo];

  return (
    <div className="rounded-card border-[1.5px] border-dashed border-tinta/70 p-6 sm:p-9">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <p className="titulo text-4xl">Plano Pro</p>

          <div role="radiogroup" aria-label="Como pagar" className="mt-6 inline-grid grid-cols-3 rounded-[4px] border border-borda p-1">
            {ORDEM.map((id) => {
              const item = PLANO_PRO.ciclos[id];
              const ativo = id === ciclo;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => setCiclo(id)}
                  className={`rounded-[3px] px-3 py-2 text-sm font-semibold transition-colors sm:px-4 ${
                    ativo ? "bg-superficie-2 text-texto shadow-[inset_0_0_0_1.5px_var(--ink-tinta)]" : "text-suave hover:text-texto"
                  }`}
                >
                  {item.rotulo}
                </button>
              );
            })}
          </div>

          <div className="mt-7" aria-live="polite">
            <p className="flex items-baseline gap-2">
              <span className="text-5xl font-bold">{formatarMoeda(c.equivalenteMensal)}</span>
              <span className="text-suave">por mês</span>
            </p>
            <p className="mt-2 min-h-[3rem] text-suave">
              {c.meses === 1
                ? "Você paga mês a mês, sem fidelidade."
                : `${formatarMoeda(c.total)} pagos a cada ${c.meses} meses. ${c.desconto}% a menos que o mensal, ${formatarMoeda(c.economia)} de economia.`}
            </p>
          </div>

          <Link href="/cadastro" className="btn-primary mt-6 h-12 w-full px-6 sm:w-auto">
            Começar teste grátis
          </Link>
          <p className="mt-3 text-sm text-suave">
            {PLANO_PRO.testeGratisDias} dias com tudo liberado, sem cartão. Depois, Pix, cartão ou boleto. Na primeira compra você
            tem {PLANO_PRO.garantiaDias} dias para pedir o dinheiro de volta.
          </p>
        </div>

        <div>
          <p className="font-semibold">Tudo incluído, para quantos tatuadores o estúdio tiver</p>
          <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {PLANO_PRO.recursos.map((r) => (
              <li key={r} className="flex gap-2.5 text-[15px]">
                <Check className="mt-1 size-4 shrink-0 text-tinta-clara" strokeWidth={2.5} />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
