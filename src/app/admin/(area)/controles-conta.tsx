"use client";

import { startTransition, useActionState, useState } from "react";
import type { EstadoAcao } from "@/lib/app";
import { formatarMoeda } from "@/lib/format";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";

type Acao = (estado: EstadoAcao, fd: FormData) => Promise<EstadoAcao>;

/**
 * Botões do administrador para uma conta. Cada botão pede confirmação
 * e a resposta (deu certo ou o motivo do erro) aparece logo abaixo.
 */
export function ControlesConta({
  nome,
  situacao,
  darPlano,
  darDiasTeste,
  cancelarPlano,
}: {
  nome: string;
  situacao: "pago" | "teste" | "vencido";
  darPlano: Acao;
  darDiasTeste: Acao;
  cancelarPlano: Acao;
}) {
  const [ePlano, aPlano, pPlano] = useActionState(darPlano, {});
  const [eTeste, aTeste, pTeste] = useActionState(darDiasTeste, {});
  const [eCancelar, aCancelar, pCancelar] = useActionState(cancelarPlano, {});
  const [ultimo, setUltimo] = useState<"plano" | "teste" | "cancelar" | null>(null);
  const ocupado = pPlano || pTeste || pCancelar;
  const estado = ultimo === "plano" ? ePlano : ultimo === "teste" ? eTeste : ultimo === "cancelar" ? eCancelar : {};

  function enviar(qual: "plano" | "teste" | "cancelar", acao: (fd: FormData) => void, pergunta: (fd: FormData) => string) {
    return (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (ocupado) return;
      const botao = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
      const fd = new FormData(e.currentTarget, botao);
      if (!confirm(pergunta(fd))) return;
      setUltimo(qual);
      startTransition(() => acao(fd));
    };
  }

  const ciclos = Object.entries(PLANO_PRO.ciclos) as [Ciclo, (typeof PLANO_PRO.ciclos)[Ciclo]][];
  const perguntaPlano = (fd: FormData) => {
    const c = PLANO_PRO.ciclos[String(fd.get("plano")) as Ciclo];
    const valor = String(fd.get("valor") ?? "").trim();
    return `Colocar o plano ${c?.rotulo.toLowerCase()} em ${nome}, por ${valor ? `R$ ${valor}` : formatarMoeda(c?.total)}?\n\nO valor entra no seu financeiro.`;
  };

  return (
    <div className="space-y-4" data-enviando={ocupado || undefined}>
      <form onSubmit={enviar("plano", aPlano, perguntaPlano)}>
        <p className="mb-2 font-semibold">Colocar assinatura</p>
        <div className="flex flex-wrap gap-2">
          {ciclos.map(([ciclo, c]) => (
            <button key={ciclo} name="plano" value={ciclo} disabled={ocupado} className="btn-primary">
              Colocar {c.rotulo.toLowerCase()} ({formatarMoeda(c.total)})
            </button>
          ))}
        </div>
      </form>

      <details className="group/abre rounded-[4px] border border-borda">
        <summary className="flex min-h-12 cursor-pointer list-none items-center px-4 font-medium text-suave hover:text-texto">
          Colocar com outro valor (desconto ou cortesia)
        </summary>
        <form onSubmit={enviar("plano", aPlano, perguntaPlano)} className="flex flex-wrap items-end gap-3 border-t border-borda p-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Plano</span>
            <select name="plano" className="input w-auto min-w-44" defaultValue="mensal">
              {ciclos.map(([ciclo, c]) => (
                <option key={ciclo} value={ciclo}>
                  {c.rotulo}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Valor recebido (R$)</span>
            <input name="valor" inputMode="decimal" required placeholder="0,00 para cortesia" className="input w-48" />
          </label>
          <button disabled={ocupado} className="btn-secondary">
            Colocar plano
          </button>
        </form>
      </details>

      <div className="flex flex-wrap gap-x-6 gap-y-4">
        {situacao !== "pago" && (
          <form
            onSubmit={enviar("teste", aTeste, (fd) => `Dar mais ${fd.get("dias")} dias de teste grátis para ${nome}?`)}
          >
            <p className="mb-2 font-semibold">Teste grátis</p>
            <div className="flex flex-wrap gap-2">
              <button name="dias" value="7" disabled={ocupado} className="btn-secondary">
                Mais 7 dias
              </button>
              <button name="dias" value="14" disabled={ocupado} className="btn-secondary">
                Mais 14 dias
              </button>
            </div>
          </form>
        )}

        {situacao !== "vencido" && (
          <form
            onSubmit={enviar("cancelar", aCancelar, (fd) =>
              fd.get("devolver") === "sim"
                ? `Cancelar a assinatura de ${nome} e devolver o dinheiro?\n\nA conta perde o acesso agora e o valor sai do seu financeiro.\n\nSe a pessoa pagou pelo site, faça também o estorno no painel do Asaas: aqui só muda o registro.`
                : situacao === "teste"
                  ? `Encerrar o teste grátis de ${nome}? A conta perde o acesso agora.`
                  : `Cancelar a assinatura de ${nome}?\n\nA conta perde o acesso agora. O valor continua no seu financeiro.`,
            )}
          >
            <p className="mb-2 font-semibold">{situacao === "teste" ? "Encerrar" : "Cancelar"}</p>
            <div className="flex flex-wrap gap-2">
              <button name="devolver" value="nao" disabled={ocupado} className="btn-secondary border-erro/60 text-red-300 hover:border-erro hover:bg-erro/10">
                {situacao === "teste" ? "Encerrar teste" : "Cancelar assinatura"}
              </button>
              {situacao === "pago" && (
                <button name="devolver" value="sim" disabled={ocupado} className="btn-secondary border-erro/60 text-red-300 hover:border-erro hover:bg-erro/10">
                  Cancelar e devolver o dinheiro
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {ocupado && (
        <p role="status" className="text-suave">
          Salvando…
        </p>
      )}
      {!ocupado && estado.erro && (
        <p role="alert" className="rounded-[4px] border border-erro/30 bg-erro/10 px-3.5 py-2.5 text-red-300">
          {estado.erro}
        </p>
      )}
      {!ocupado && estado.ok && (
        <p role="status" className="rounded-[4px] border border-sucesso/30 bg-sucesso/10 px-3.5 py-2.5 text-green-300">
          {estado.ok}
        </p>
      )}
    </div>
  );
}
