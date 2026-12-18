import { Suspense } from "react";
import { Check, MessageCircle } from "lucide-react";
import { agoraMs, sessao } from "@/lib/app";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import { formatarData, formatarMoeda, linkWhatsApp, ROTULO_PLANO } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Painel } from "@/components/ui/pagina";

export const metadata = { title: "Minha assinatura | inkgestao" };

export default function AssinaturaPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  // sessao(), não contexto(): esta tela precisa abrir mesmo com o plano vencido.
  const { supabase, userId } = await sessao();
  const [{ data: a }, { data: perfil }] = await Promise.all([
    supabase.from("assinaturas").select("*").eq("tatuador_id", userId).maybeSingle(),
    supabase.from("perfis").select("nome, nome_estudio").eq("id", userId).single(),
  ]);

  const agora = agoraMs();
  const validoAte = a ? new Date(a.valido_ate).getTime() : 0;
  const ativo = validoAte > agora;
  const diasRestantes = Math.max(Math.ceil((validoAte - agora) / 86_400_000), 0);
  const suporte = process.env.NEXT_PUBLIC_WHATSAPP_SUPORTE ?? null;

  const mensagemAssinar = (ciclo: Ciclo) =>
    linkWhatsApp(
      suporte,
      `Olá! Quero assinar o inkgestao Plano Pro ${PLANO_PRO.ciclos[ciclo].rotulo.toLowerCase()} ` +
        `(${formatarMoeda(PLANO_PRO.ciclos[ciclo].total)}). Estúdio: ${perfil?.nome_estudio || perfil?.nome}.`,
    );

  return (
    <Pagina>
      <Cabecalho titulo="Minha assinatura" descricao="Seu plano, até quando ele vale e como pagar." />

      <Painel className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm text-fraco">Plano atual</p>
            <p className="mt-1 text-2xl font-semibold">{a ? ROTULO_PLANO[a.plano] : "Nenhum"}</p>
            <p className={`mt-1 text-sm ${ativo ? "text-suave" : "text-erro"}`}>
              {!a
                ? "Sua conta ainda não tem um plano."
                : ativo
                  ? `Válido até ${formatarData(a.valido_ate)}, ${diasRestantes} ${diasRestantes === 1 ? "dia" : "dias"} restantes`
                  : `Venceu em ${formatarData(a.valido_ate)}. Seus dados continuam guardados.`}
            </p>
          </div>
          {a?.plano === "teste" && ativo && (
            <div className="w-full max-w-xs">
              <div className="mb-1.5 flex justify-between text-xs text-fraco">
                <span>Teste grátis</span>
                <span>
                  {PLANO_PRO.testeGratisDias - diasRestantes} de {PLANO_PRO.testeGratisDias} dias
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-superficie-2">
                <div
                  className="h-full rounded-full bg-tinta"
                  style={{ width: `${((PLANO_PRO.testeGratisDias - diasRestantes) / PLANO_PRO.testeGratisDias) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </Painel>

      <h2 className="mb-4 text-xl font-semibold">Plano Pro: escolha como pagar</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {(Object.keys(PLANO_PRO.ciclos) as Ciclo[]).map((id) => {
          const c = PLANO_PRO.ciclos[id];
          const atual = a?.plano === id && ativo;
          const link = mensagemAssinar(id);
          return (
            <div key={id} className={`flex flex-col rounded-card border p-5 ${id ==="anual" ? "border-tinta/60 bg-tinta/[0.07]" : "border-borda bg-superficie"}`}>
              <div className="flex items-center justify-between">
                <p className="font-medium">{c.rotulo}</p>
                {c.desconto > 0 && <span className="rounded-full bg-tinta/15 px-2.5 py-0.5 text-xs text-tinta-clara">−{c.desconto}%</span>}
              </div>
              <p className="mt-4 text-3xl font-semibold tabular-nums">
                {formatarMoeda(c.equivalenteMensal)}
                <span className="text-base font-normal text-fraco">/mês</span>
              </p>
              <p className="mt-1 text-sm text-fraco">
                {c.meses === 1 ? "cobrado todo mês" : `${formatarMoeda(c.total)} a cada ${c.meses} meses`}
              </p>
              <div className="mt-5 pt-1">
                {atual ? (
                  <p className="inline-flex items-center gap-1.5 text-sm text-sucesso">
                    <Check className="size-4" /> Seu plano atual
                  </p>
                ) : link ? (
                  <a href={link} target="_blank" rel="noreferrer" className={id === "anual" ? "btn-primary w-full" : "btn-secondary w-full"}>
                    <MessageCircle className="size-4" /> Assinar {c.rotulo.toLowerCase()}
                  </a>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-6 max-w-2xl text-sm text-fraco">
        {suporte
          ? "O pagamento online por Pix e cartão está sendo ativado. Por enquanto, a assinatura é feita pelo WhatsApp e liberada em seguida."
          : "O pagamento online por Pix e cartão está sendo ativado. Enquanto isso, a assinatura é liberada manualmente pela equipe inkgestao."}{" "}
        Tudo continua liberado no Plano Pro, sem limite de tatuadores, clientes ou sessões.
      </p>
    </Pagina>
  );
}
