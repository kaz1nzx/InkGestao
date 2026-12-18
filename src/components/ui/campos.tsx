// Campos de formulário sem estado: servem em Server e Client Components.
import type { ReactNode } from "react";
import { InputTelefone } from "./input-telefone";

type Base = {
  label: string;
  name: string;
  dica?: string;
  opcional?: boolean;
  className?: string;
};

function Rotulo({ label, opcional }: { label: string; opcional?: boolean }) {
  return (
    <span className="mb-1.5 block text-sm font-medium">
      {label}
      {opcional && <span className="font-normal text-fraco"> (opcional)</span>}
    </span>
  );
}

export function Campo({
  label, name, dica, opcional, className, type = "text", defaultValue, required, placeholder, step, min, max, inputMode, autoComplete,
}: Base & {
  type?: string;
  defaultValue?: string | number | null;
  required?: boolean;
  placeholder?: string;
  step?: string;
  min?: string | number;
  max?: string | number;
  inputMode?: "decimal" | "numeric" | "tel" | "email" | "text";
  autoComplete?: string;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <Rotulo label={label} opcional={opcional} />
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? undefined}
        required={required}
        placeholder={placeholder}
        step={step}
        min={min}
        max={max}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className="input"
      />
      {dica && <span className="mt-1.5 block text-sm text-fraco">{dica}</span>}
    </label>
  );
}

/** Telefone/WhatsApp: já sai formatado como (15) 99999-9999 enquanto a pessoa digita. */
export function CampoTelefone(props: Base & { defaultValue?: string | null; required?: boolean }) {
  return (
    <label className={`block ${props.className ?? ""}`}>
      <Rotulo label={props.label} opcional={props.opcional} />
      <InputTelefone name={props.name} defaultValue={props.defaultValue} required={props.required} />
      {props.dica && <span className="mt-1.5 block text-sm text-fraco">{props.dica}</span>}
    </label>
  );
}

/** Valor em R$: texto com teclado numérico, aceita vírgula. */
export function CampoMoeda(props: Base & { defaultValue?: number | null; required?: boolean }) {
  const v = props.defaultValue ? String(props.defaultValue).replace(".", ",") : undefined;
  return (
    <label className={`block ${props.className ?? ""}`}>
      <Rotulo label={props.label} opcional={props.opcional} />
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[15px] text-fraco">R$</span>
        <input
          name={props.name}
          inputMode="decimal"
          defaultValue={v}
          required={props.required}
          placeholder="0,00"
          className="input pl-10 tabular-nums"
        />
      </div>
      {props.dica && <span className="mt-1.5 block text-sm text-fraco">{props.dica}</span>}
    </label>
  );
}

export function AreaTexto({
  label, name, dica, opcional, className, defaultValue, rows = 3, placeholder, required,
}: Base & { defaultValue?: string | null; rows?: number; placeholder?: string; required?: boolean }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <Rotulo label={label} opcional={opcional} />
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? undefined}
        placeholder={placeholder}
        required={required}
        className="input h-auto py-2.5 leading-relaxed"
      />
      {dica && <span className="mt-1.5 block text-sm text-fraco">{dica}</span>}
    </label>
  );
}

export function Selecao({
  label, name, dica, opcional, className, opcoes, defaultValue, vazio, required,
}: Base & {
  opcoes: { valor: string; rotulo: string }[];
  defaultValue?: string | null;
  vazio?: string;
  required?: boolean;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <Rotulo label={label} opcional={opcional} />
      <select name={name} defaultValue={defaultValue ?? ""} required={required} className="input appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%237d7d90%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:14px] bg-[right_14px_center] bg-no-repeat pr-10">
        {vazio !== undefined && <option value="">{vazio}</option>}
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
      {dica && <span className="mt-1.5 block text-sm text-fraco">{dica}</span>}
    </label>
  );
}

export function Caixa({ label, name, defaultChecked, dica }: { label: string; name: string; defaultChecked?: boolean; dica?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-tinta"
      />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {dica && <span className="block text-sm text-fraco">{dica}</span>}
      </span>
    </label>
  );
}

export function Grade({ children, colunas = 2 }: { children: ReactNode; colunas?: 2 | 3 }) {
  return <div className={`grid gap-4 ${colunas === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>{children}</div>;
}
