"use client";

import { useEffect, useRef, useState } from "react";

/** Campo de assinatura: o cliente assina com o dedo ou o mouse. Grava um PNG em base64 no input escondido. */
export function CampoAssinatura({ name }: { name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const desenhando = useRef(false);
  const [valor, setValor] = useState("");

  useEffect(() => {
    const c = canvas.current!;
    const ajustar = () => {
      const r = c.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = r.width * dpr;
      c.height = r.height * dpr;
      const ctx = c.getContext("2d")!;
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#2b2140";
      setValor("");
    };
    ajustar();
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, []);

  const ponto = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-md bg-papel">
        <canvas
          ref={canvas}
          aria-label="Área de assinatura"
          className="block h-44 w-full cursor-crosshair touch-none"
          onPointerDown={(e) => {
            desenhando.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            const ctx = canvas.current!.getContext("2d")!;
            const p = ponto(e);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
          }}
          onPointerMove={(e) => {
            if (!desenhando.current) return;
            const ctx = canvas.current!.getContext("2d")!;
            const p = ponto(e);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }}
          onPointerUp={() => {
            desenhando.current = false;
            setValor(canvas.current!.toDataURL("image/png"));
          }}
        />
        <span className="pointer-events-none absolute right-4 bottom-10 left-4 border-b border-dashed border-papel-tinta/30" />
        <span className="pointer-events-none absolute bottom-3 left-4 text-xs text-papel-tinta/50">
          Assinatura do cliente
        </span>
      </div>
      <div className="mt-2 flex justify-between text-sm">
        <span className={valor ? "text-sucesso" : "text-fraco"}>{valor ? "Assinado" : "Assine no quadro acima"}</span>
        <button
          type="button"
          className="text-fraco hover:text-texto"
          onClick={() => {
            const c = canvas.current!;
            c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
            setValor("");
          }}
        >
          Limpar
        </button>
      </div>
      <input type="hidden" name={name} value={valor} />
    </div>
  );
}
