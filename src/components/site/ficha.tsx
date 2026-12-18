import type { CSSProperties } from "react";

// A ficha de sessão desenhada como um stencil: só traço claro sobre o preto.
// Ao abrir a página, as linhas se traçam uma vez (o único movimento automático do site)
// e o texto aparece depois. Dados fictícios.

const CAMPOS: [string, string][] = [
  ["Cliente", "Marina Souza"],
  ["Projeto", "Ramo de oliveira, fine line"],
  ["Local", "Antebraço interno, 14 cm"],
  ["Quando", "Terça, 15/12, das 14h às 17h"],
  ["Tatuador", "Duda"],
];

/** Uma linha de stencil que se traça da esquerda (ou de cima) com atraso em ms. */
function Traco({ atraso, vertical, className }: { atraso: number; vertical?: boolean; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute bg-tinta shadow-[0_0_3px_rgb(255_255_255/0.5)] ${
        vertical
          ? "w-[1.5px] origin-top animate-[tracar-y_0.5s_var(--ease-saida)_both]"
          : "h-[1.5px] origin-left animate-[tracar-x_0.6s_var(--ease-saida)_both]"
      } ${className}`}
      style={{ animationDelay: `${atraso}ms` }}
    />
  );
}

const depois = (atraso: number): CSSProperties => ({ animationDelay: `${atraso}ms` });

export function Ficha() {
  return (
    <figure className="relative mx-auto w-full max-w-[26rem] rotate-[-1.5deg]" aria-label="Exemplo de ficha de sessão no inkgestao">
      {/* moldura */}
      <Traco atraso={0} className="top-0 right-0 left-0" />
      <Traco atraso={150} vertical className="top-0 bottom-0 left-0" />
      <Traco atraso={300} vertical className="top-0 right-0 bottom-0" />
      <Traco atraso={450} className="right-0 bottom-0 left-0" />

      <div className="px-6 pt-6 pb-7 sm:px-7">
        <p className="titulo animate-[aparecer_0.5s_both] text-[2rem]" style={depois(700)}>
          Ficha de sessão nº 142
        </p>

        <dl className="mt-5 space-y-3 text-[15px]">
          {CAMPOS.map(([k, v], i) => (
            <div key={k} className="relative flex items-baseline gap-3 pb-1.5">
              <dt className="w-20 shrink-0 animate-[aparecer_0.5s_both] text-sm text-suave" style={depois(800 + i * 60)}>
                {k}
              </dt>
              <dd className="animate-[aparecer_0.5s_both] font-semibold" style={depois(850 + i * 60)}>
                {v}
              </dd>
              <Traco atraso={550 + i * 70} className="right-0 bottom-0 left-0 opacity-70" />
            </div>
          ))}
        </dl>

        <dl className="relative mt-6 grid grid-cols-3 text-center">
          <Traco atraso={950} className="top-0 right-0 left-0" />
          <Traco atraso={950} className="right-0 bottom-0 left-0" />
          <Traco atraso={1050} vertical className="top-0 bottom-0 left-1/3" />
          <Traco atraso={1100} vertical className="top-0 bottom-0 left-2/3" />
          {[
            ["Valor", "R$ 650"],
            ["Sinal", "R$ 200"],
            ["Falta", "R$ 450"],
          ].map(([k, v], i) => (
            <div key={k} className="animate-[aparecer_0.5s_both] px-2 py-2.5" style={depois(1200 + i * 60)}>
              <dt className="text-sm text-suave">{k}</dt>
              <dd className="mt-0.5 text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <svg viewBox="0 0 160 40" className="h-9 w-36 text-texto" fill="none" aria-hidden="true">
              <path
                d="M4 28c8-14 14-22 18-20s-6 22-2 22 10-18 16-18-2 16 4 16 8-12 14-12 0 10 6 10 10-8 18-9 12 4 20 1 14-8 22-6 10 3 14 1"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                className="animate-[tracejar_1.1s_ease-in-out_1.4s_both]"
              />
            </svg>
            <p className="animate-[aparecer_0.5s_both] text-sm text-suave" style={depois(1500)}>
              Anamnese assinada na tela
            </p>
          </div>
          <p
            className="animate-[aparecer_0.4s_both] rotate-[-10deg] rounded-[4px] border-2 border-tinta px-2.5 py-1 text-sm font-bold text-tinta-clara"
            style={depois(2300)}
          >
            Sinal pago
          </p>
        </div>
      </div>
    </figure>
  );
}
