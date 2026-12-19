import { Suspense } from "react";
import Link from "next/link";
import { Check, CreditCard, Minus, MessageCircle, X } from "lucide-react";
import { pagamentoAutomaticoAtivo } from "@/lib/asaas";
import { agoraMs, sessao } from "@/lib/app";
import { PLANO_PRO, WHATSAPP_VENDAS, type Ciclo } from "@/lib/plano";
import { formatarData, formatarMoeda, linkWhatsApp, ROTULO_PLANO } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Painel } from "@/components/ui/pagina";

export const metadata = { title: "Minha assinatura | inkgestao" };

export default function AssinaturaPage(props: PageProps<"/painel/assinatura">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

const ORDEM: Ciclo[] = ["mensal", "semestral", "anual"];

// ---------- comparação: o mesmo dia a dia, de três jeitos ----------

type Nota = "sim" | "mais-ou-menos" | "nao";
const JEITOS = ["Agenda de papel", "Bloco de notas do celular", "inkgestao"] as const;

const COMPARACAO: { tarefa: string; notas: [Nota, Nota, Nota]; detalhe: [string, string, string] }[] = [
  {
    tarefa: "Marcar horário e ver o mês inteiro",
    notas: ["sim", "mais-ou-menos", "sim"],
    detalhe: ["Folheando página por página", "Lista solta, sem calendário", "Calendário do mês e grade da semana"],
  },
  {
    tarefa: "Saber quem já pagou o sinal e quem pagou tudo",
    notas: ["mais-ou-menos", "mais-ou-menos", "sim"],
    detalhe: ["Se lembrar de anotar", "Se lembrar de anotar", "Sessão paga fica verde, escrito Pago"],
  },
  {
    tarefa: "Achar a ficha e o histórico de um cliente",
    notas: ["nao", "mais-ou-menos", "sim"],
    detalhe: ["Procurar em cadernos antigos", "Procurar nas conversas", "Tudo na página do cliente"],
  },
  {
    tarefa: "Anamnese assinada e guardada",
    notas: ["mais-ou-menos", "nao", "sim"],
    detalhe: ["Papel que molha e se perde", "Não tem", "Assinatura na tela, guardada na ficha dele"],
  },
  {
    tarefa: "Mandar lembrete e cuidados pelo WhatsApp",
    notas: ["nao", "mais-ou-menos", "sim"],
    detalhe: ["Digitar tudo de novo", "Copiar e colar texto", "Mensagem pronta, com um toque"],
  },
  {
    tarefa: "Calcular a comissão de quem trabalha com você",
    notas: ["mais-ou-menos", "mais-ou-menos", "sim"],
    detalhe: ["Na calculadora, no fim do mês", "Na calculadora, no fim do mês", "Calculada sozinha e lançada nas despesas"],
  },
  {
    tarefa: "Saber quanto o estúdio lucrou no mês",
    notas: ["nao", "nao", "sim"],
    detalhe: ["Somar tudo à mão", "Somar tudo à mão", "Entradas, despesas e lucro prontos"],
  },
  {
    tarefa: "Avisar quando o material está acabando",
    notas: ["nao", "nao", "sim"],
    detalhe: ["Só quando falta", "Só quando falta", "Alerta de estoque mínimo"],
  },
  {
    tarefa: "Não perder nada se o caderno sumir ou o celular quebrar",
    notas: ["nao", "mais-ou-menos", "sim"],
    detalhe: ["Perdeu, acabou", "Depende do backup", "Guardado na nuvem, abre em qualquer aparelho"],
  },
];

const ROTULO_NOTA: Record<Nota, string> = { sim: "Sim", "mais-ou-menos": "Dá trabalho", nao: "Não" };

function Marca({ nota }: { nota: Nota }) {
  const I = nota === "sim" ? Check : nota === "nao" ? X : Minus;
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${nota === "sim" ? "text-texto" : "text-suave"}`}>
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
          nota === "sim" ? "bg-sucesso text-preto" : nota === "nao" ? "border border-erro/60 text-erro" : "border border-borda text-suave"
        }`}
      >
        <I className="size-3.5" strokeWidth={3} />
      </span>
      {ROTULO_NOTA[nota]}
    </span>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/painel/assinatura">["searchParams"] }) {
  const voltouDoPagamento = (await searchParams).pago === "1";
  const pagarNoSite = pagamentoAutomaticoAtivo();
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

  const linkAssinar = (ciclo: Ciclo) =>
    linkWhatsApp(
      WHATSAPP_VENDAS,
      `Olá! Quero assinar o inkgestao Plano Pro ${PLANO_PRO.ciclos[ciclo].rotulo.toLowerCase()} ` +
        `(${formatarMoeda(PLANO_PRO.ciclos[ciclo].total)}). Estúdio: ${perfil?.nome_estudio || perfil?.nome}.`,
    );

  return (
    <Pagina>
      <Cabecalho titulo="Minha assinatura" descricao="Seu plano, até quando ele vale e como assinar o Pro." />

      {voltouDoPagamento && (
        <p role="status" className="mb-6 rounded-[4px] border border-sucesso/30 bg-sucesso/10 px-4 py-3 text-lg text-green-300">
          Obrigado! Assim que o pagamento for confirmado, seu plano é liberado sozinho. No Pix leva poucos segundos; recarregue esta página
          para ver a nova validade. Se passar de 10 minutos, fale com a gente pelo WhatsApp.
        </p>
      )}

      <Painel className="mb-10">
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
          {/* Com dias extras dados pelo administrador, a conta "X de 3" ficaria negativa. */}
          {a?.plano === "teste" && ativo && diasRestantes <= PLANO_PRO.testeGratisDias && (
            <div className="w-full max-w-xs">
              <div className="mb-1.5 flex justify-between text-xs text-fraco">
                <span>Teste grátis</span>
                <span>
                  {PLANO_PRO.testeGratisDias - diasRestantes} de {PLANO_PRO.testeGratisDias} dias
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-superficie-2">
                <div
                  className="barra-cresce h-full rounded-full bg-tinta"
                  style={{ width: `${((PLANO_PRO.testeGratisDias - diasRestantes) / PLANO_PRO.testeGratisDias) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </Painel>

      {/* ---------- planos ---------- */}
      <h2 className="titulo-app text-2xl">Plano Pro: escolha como pagar</h2>
      <p className="mt-1 mb-6 text-suave">
        O sistema é o mesmo nos três. Muda só a forma de pagar: quanto mais tempo, mais barato fica o mês.
      </p>

      <div className="grid gap-5 md:grid-cols-3 md:gap-4 lg:gap-6">
        {ORDEM.map((id) => {
          const c = PLANO_PRO.ciclos[id];
          const atual = a?.plano === id && ativo;
          const destaque = id === "anual";
          const link = linkAssinar(id);
          return (
            <article
              key={id}
              className={`group/plano relative flex flex-col rounded-card border-[1.5px] p-6 transition-[transform,box-shadow,border-color,background-color] duration-300 ease-saida hover:z-10 hover:-translate-y-2 hover:scale-[1.04] hover:border-tinta hover:shadow-[0_24px_50px_-18px_rgb(0_0_0/0.9),0_0_0_1px_rgb(255_255_255/0.08)] focus-within:z-10 focus-within:-translate-y-2 focus-within:scale-[1.04] focus-within:border-tinta motion-reduce:transform-none ${
                destaque ? "border-tinta/70 bg-tinta/[0.06]" : "border-borda bg-superficie hover:bg-superficie-2"
              }`}
            >
              <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-bold">{c.rotulo}</h3>
                {c.desconto > 0 && (
                  <span className="rounded-[4px] bg-tinta px-2.5 py-0.5 text-sm font-bold text-preto">{c.desconto}% mais barato</span>
                )}
              </div>
              {destaque && <p className="mt-1 text-sm font-semibold text-tinta-clara">O que mais economiza</p>}

              <p className="mt-5 flex items-baseline gap-1.5">
                <span className="text-4xl font-bold tabular-nums">{formatarMoeda(c.equivalenteMensal)}</span>
                <span className="text-suave">por mês</span>
              </p>
              <p className="mt-2 min-h-12 text-suave">
                {c.meses === 1
                  ? "Você paga mês a mês, sem fidelidade."
                  : `${formatarMoeda(c.total)} a cada ${c.meses} meses. Você economiza ${formatarMoeda(c.economia)}.`}
              </p>

              <div className="mt-auto pt-6">
                {atual && (
                  <p className="mb-3 inline-flex items-center gap-1.5 font-semibold text-sucesso">
                    <Check className="size-5" /> Seu plano atual
                  </p>
                )}
                {pagarNoSite && (
                  <Link
                    href={`/painel/assinatura/pagar?plano=${id}`}
                    className={`${destaque ? "btn-primary" : "btn-secondary"} h-14 w-full text-lg transition-[background-color,border-color,gap] duration-300 group-hover/plano:gap-3 ${
                      destaque ? "" : "group-hover/plano:border-tinta group-hover/plano:bg-tinta group-hover/plano:text-preto"
                    }`}
                  >
                    <CreditCard className="size-5 transition-transform duration-300 group-hover/plano:-rotate-6 group-hover/plano:scale-110" />
                    Assinar Pro
                  </Link>
                )}
                {!pagarNoSite && link && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className={`${destaque ? "btn-primary" : "btn-secondary"} h-14 w-full text-lg transition-[background-color,border-color,gap] duration-300 group-hover/plano:gap-3 ${
                      destaque ? "" : "group-hover/plano:border-tinta group-hover/plano:bg-tinta group-hover/plano:text-preto"
                    }`}
                  >
                    <MessageCircle className="size-5 transition-transform duration-300 group-hover/plano:-rotate-12 group-hover/plano:scale-110" />
                    Assinar Pro
                  </a>
                )}
                {pagarNoSite ? (
                  <p className="mt-2 text-center text-sm text-fraco">
                    Pix, cartão ou boleto.{" "}
                    {link && (
                      <a href={link} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-texto">
                        Prefiro combinar pelo WhatsApp
                      </a>
                    )}
                  </p>
                ) : (
                  <p className="mt-2 text-center text-sm text-fraco">Abre uma conversa no WhatsApp {WHATSAPP_VENDAS}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-6 max-w-3xl text-suave">
        {pagarNoSite
          ? "Ao tocar em Assinar Pro, você paga por Pix, cartão ou boleto e o plano é liberado sozinho, assim que o pagamento é confirmado. Não há cobrança automática: antes de vencer, você decide se renova."
          : "Ao tocar em Assinar Pro, o WhatsApp abre com a mensagem pronta. A gente combina o pagamento por Pix ou cartão e libera o plano assim que o pagamento cair."}{" "}
        Seus dados continuam todos aqui. Na primeira compra você tem {PLANO_PRO.garantiaDias} dias para pedir o dinheiro de volta.
      </p>

      {/* ---------- comparação ---------- */}
      <section className="mt-14" aria-labelledby="comparacao">
        <h2 id="comparacao" className="titulo-app text-2xl">
          Agenda de papel, bloco de notas ou inkgestao?
        </h2>
        <p className="mt-1 mb-6 max-w-3xl text-suave">
          O dia a dia do estúdio feito de três jeitos. Veja o que cada um resolve.
        </p>

        {/* computador e tablet: tabela */}
        <div className="hidden overflow-hidden rounded-card border border-borda md:block">
          <table className="w-full text-left">
            <thead className="bg-superficie-2">
              <tr>
                <th scope="col" className="w-[28%] px-5 py-4 font-semibold">
                  O que você precisa fazer
                </th>
                {JEITOS.map((j, i) => (
                  <th key={j} scope="col" className={`px-5 py-4 font-semibold ${i === 2 ? "bg-tinta/10 text-tinta-clara" : ""}`}>
                    {j}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-borda">
              {COMPARACAO.map((linha) => (
                <tr key={linha.tarefa} className="bg-superficie transition-colors hover:bg-superficie-2">
                  <th scope="row" className="px-5 py-4 align-top font-semibold">
                    {linha.tarefa}
                  </th>
                  {linha.notas.map((nota, i) => (
                    <td key={i} className={`px-5 py-4 align-top ${i === 2 ? "bg-tinta/[0.05]" : ""}`}>
                      <Marca nota={nota} />
                      <span className="mt-1 block text-sm text-suave">{linha.detalhe[i]}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* celular: um cartão por tarefa */}
        <ul className="space-y-3 md:hidden">
          {COMPARACAO.map((linha) => (
            <li key={linha.tarefa} className="rounded-card border border-borda bg-superficie p-4">
              <p className="text-[1.0625rem] font-semibold">{linha.tarefa}</p>
              <dl className="mt-3 space-y-2.5">
                {JEITOS.map((j, i) => (
                  <div key={j} className={`rounded-[4px] p-2.5 ${i === 2 ? "border border-tinta/50 bg-tinta/[0.06]" : "bg-superficie-2/60"}`}>
                    <dt className="text-sm text-suave">{j}</dt>
                    <dd className="mt-1">
                      <Marca nota={linha.notas[i]} />
                      <span className="mt-0.5 block text-sm text-suave">{linha.detalhe[i]}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- o que vem no Pro ---------- */}
      <section className="mt-14" aria-labelledby="incluso">
        <h2 id="incluso" className="titulo-app text-2xl">
          Tudo o que vem no Pro
        </h2>
        <p className="mt-1 mb-6 text-suave">Sem limite de tatuadores, clientes ou sessões. Nada fica de fora em nenhum dos três planos.</p>
        <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLANO_PRO.recursos.map((r) => (
            <li key={r} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-sucesso text-preto" aria-hidden="true">
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              <span className="text-[1.0625rem]">{r}</span>
            </li>
          ))}
        </ul>
      </section>
    </Pagina>
  );
}
