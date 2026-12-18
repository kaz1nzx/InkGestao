"use client";

import { Printer } from "lucide-react";

export function BotaoImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-secondary">
      <Printer className="size-4" /> Imprimir ou salvar PDF
    </button>
  );
}
