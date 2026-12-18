"use client";

import type { FormEvent } from "react";
import { formatarTelefone } from "@/lib/format";

type Props = {
  name: string;
  defaultValue?: string | null;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  className?: string;
};

/** Telefone que se formata enquanto a pessoa digita: (15) 99999-9999. */
export function InputTelefone({ name, defaultValue, required, placeholder = "(15) 99999-9999", autoComplete = "tel", className = "input" }: Props) {
  function aoDigitar(e: FormEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const cursor = el.selectionStart ?? el.value.length;
    // quantos dígitos vêm antes do cursor: depois de formatar, o cursor volta para o mesmo dígito
    const digitosAntes = el.value.slice(0, cursor).replace(/\D/g, "").length;
    const novo = formatarTelefone(el.value);
    if (novo === el.value) return;
    el.value = novo;
    let pos = 0;
    for (let vistos = 0; pos < novo.length && vistos < digitosAntes; pos++) {
      if (/\d/.test(novo[pos])) vistos++;
    }
    el.setSelectionRange(pos, pos);
  }

  return (
    <input
      name={name}
      type="tel"
      inputMode="tel"
      autoComplete={autoComplete}
      defaultValue={defaultValue ? formatarTelefone(defaultValue) : undefined}
      required={required}
      placeholder={placeholder}
      onInput={aoDigitar}
      className={className}
    />
  );
}
