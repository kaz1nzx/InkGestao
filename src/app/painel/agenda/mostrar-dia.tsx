"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * No celular o quadro do dia fica embaixo do calendário. Quando a pessoa toca
 * em outro dia e o quadro está fora da tela, rola até ele para ela ver o resultado.
 */
export function MostrarDia({ dia, children }: { dia: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Compara com o dia anterior (e não com "primeira vez"): no modo de desenvolvimento
  // o React roda o efeito duas vezes ao montar, e a página rolava sozinha ao abrir.
  const anterior = useRef(dia);

  useEffect(() => {
    if (anterior.current === dia) return;
    anterior.current = dia;
    const el = ref.current;
    if (!el) return;
    const { top } = el.getBoundingClientRect();
    if (top > window.innerHeight - 160 || top < 0) {
      const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
    }
  }, [dia]);

  return <div ref={ref} className="scroll-mt-6">{children}</div>;
}
