import { Suspense } from "react";
import Link from "next/link";
import { CalendarPlus, Check, FilePlus, Receipt, TriangleAlert, UserPlus } from "lucide-react";
import { agoraMs, buscarTudo, contexto, hojeSP, inicioDoDiaISO, limitesDoMes, partesSP, somarDias } from "@/lib/app";
import { COR_STATUS, formatarDataHora, formatarDiaLongo, formatarHora, formatarMoeda, ROTULO_STATUS } from "@/lib/format";
import { Carregando, Indicador, Pagina, Painel, Status } from "@/components/ui/pagina";

export const metadata = { title: "Início | inkgestao" };

export default function PainelPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}

// ?de=inicio faz o botão "Voltar" dessas telas trazer a pessoa de volta para cá.
// Na ordem do atendimento: cliente, orçamento, sessão; depois o dinheiro.
const ATALHOS = [
  { href: "/painel/clientes/novo?de=inicio", rotulo: "Cadastrar cliente", icone: UserPlus },
  { href: "/painel/orcamentos/novo?de=inicio", rotulo: "Fazer orçamento", icone: FilePlus },
  { href: "/painel/agenda/nova?de=inicio", rotulo: "Marcar sessão", icone: CalendarPlus },
  { href: "/painel/financeiro?de=inicio#nova-despesa", rotulo: "Lançar despesa", icone: Receipt },
];

async function Conteudo() {
  const { supabase, userId } = await contexto();
  const hoje = hojeSP();
  const { primeiro, ultimo } = limitesDoMes(hoje);
  const amanha = somarDias(hoje, 1);

  const [
    { data: perfil },
    { data: assinatura },
    { data: doDia },
    { data: proximos },
    { data: concluidasMes },
    { data: recebidoMes },
    { data: despesasMes },
    { data: aReceber },
    { data: produtos },
    { count: orcamentosNovos },
    clientes,
    { count: totalClientes },
    { count: totalServicos },
    { count: totalEquipe },
    { count: totalSessoes },
  ] = await Promise.all([
    supabase.from("perfis").select("nome, nome_estudio, meta_mensal").eq("id", userId).single(),
    supabase.from("assinaturas").select("plano, valido_ate").eq("tatuador_id", userId).maybeSingle(),
    supabase
      .from("agendamentos_detalhados")
      .select("id, inicio, fim, status, cliente_nome, servico_nome, profissional_nome, profissional_cor, saldo_devedor")
      .gte("inicio", inicioDoDiaISO(hoje))
      .lt("inicio", inicioDoDiaISO(amanha))
      .neq("status", "cancelado")
      .order("inicio"),
    supabase
      .from("agendamentos_detalhados")
      .select("id, inicio, status, cliente_nome, sinal_quitado, valor_sinal")
      .gte("inicio", inicioDoDiaISO(amanha))
      .lt("inicio", inicioDoDiaISO(somarDias(hoje, 8)))
      .in("status", ["agendado", "confirmado"])
      .order("inicio"),
    supabase
      .from("agendamentos")
      .select("valor_total")
      .eq("status", "concluido")
      .gte("inicio", inicioDoDiaISO(primeiro))
      .lt("inicio", inicioDoDiaISO(somarDias(ultimo, 1))),
    supabase.from("pagamentos").select("valor, tipo").gte("pago_em", primeiro).lte("pago_em", ultimo),
    supabase.from("despesas").select("valor, paga").gte("data", primeiro).lte("data", ultimo),
    supabase.from("agendamentos_detalhados").select("saldo_devedor").eq("status", "concluido").gt("saldo_devedor", 0),
    supabase.from("produtos").select("nome, quantidade, estoque_minimo").eq("ativo", true),
    supabase.from("orcamentos").select("id", { count: "exact", head: true }).in("status", ["novo", "analise"]),
    buscarTudo((ini, fim) =>
      supabase.from("clientes").select("id, nome, data_nascimento").not("data_nascimento", "is", null).order("id").range(ini, fim),
    ),
    supabase.from("clientes").select("id", { count: "exact", head: true }),
    supabase.from("servicos").select("id", { count: "exact", head: true }),
    supabase.from("profissionais").select("id", { count: "exact", head: true }),
    supabase.from("agendamentos").select("id", { count: "exact", head: true }),
  ]);

  const soma = <T,>(l: T[] | null, f: (x: T) => number) => (l ?? []).reduce((t, x) => t + f(x), 0);
  const faturamento = soma(concluidasMes, (a) => Number(a.valor_total));
  const recebido = soma(recebidoMes, (p) => Number(p.valor));
  const sinais = soma((recebidoMes ?? []).filter((p) => p.tipo === "sinal"), (p) => Number(p.valor));
  const despesas = soma(despesasMes, (d) => Number(d.valor));
  const contasAPagar = (despesasMes ?? []).filter((d) => !d.paga).length;
  const emAberto = soma(aReceber, (a) => Number(a.saldo_devedor ?? 0));
  const meta = perfil?.meta_mensal ? Number(perfil.meta_mensal) : null;
  const progresso = meta ? Math.min(100, Math.round((faturamento / meta) * 100)) : null;

  const estoqueBaixo = (produtos ?? []).filter((p) => Number(p.estoque_minimo) > 0 && Number(p.quantidade) <= Number(p.estoque_minimo));
  const semSinal = (proximos ?? []).filter((s) => s.status === "agendado" && Number(s.valor_sinal) > 0 && !s.sinal_quitado);
  const mesDia = hoje.slice(5);
  const aniversarioHoje = clientes.filter((c) => c.data_nascimento?.slice(5) === mesDia);

  const alertas = [
    semSinal.length > 0 && { href: "/painel/agenda", texto: `${semSinal.length} ${semSinal.length === 1 ? "sessão" : "sessões"} nos próximos 7 dias sem sinal pago` },
    (orcamentosNovos ?? 0) > 0 && { href: "/painel/orcamentos", texto: `${orcamentosNovos} ${orcamentosNovos === 1 ? "orçamento aguardando" : "orçamentos aguardando"} resposta` },
    estoqueBaixo.length > 0 && { href: "/painel/estoque", texto: `Repor: ${estoqueBaixo.slice(0, 3).map((p) => p.nome).join(", ")}${estoqueBaixo.length > 3 ? "…" : ""}` },
    contasAPagar > 0 && { href: "/painel/financeiro", texto: `${contasAPagar} ${contasAPagar === 1 ? "conta" : "contas"} do mês ainda a pagar` },
    ...aniversarioHoje.map((c) => ({ href: `/painel/clientes/${c.id}`, texto: `${c.nome} faz aniversário hoje` })),
  ].filter(Boolean) as { href: string; texto: string }[];

  const diasPlano = assinatura ? Math.max(Math.ceil((new Date(assinatura.valido_ate).getTime() - agoraMs()) / 86_400_000), 0) : null;
  const diasTeste = assinatura?.plano === "teste" ? diasPlano : null;
  // O plano pago não renova sozinho: sem este aviso, a pessoa perderia o acesso de surpresa.
  const vencendo = assinatura && assinatura.plano !== "teste" && diasPlano !== null && diasPlano <= 5 ? diasPlano : null;
  const primeiroNome = perfil?.nome?.trim().split(/\s+/)[0];
  const hora = Number(partesSP(new Date(agoraMs())).hour);
  const saudacao = hora >= 5 && hora < 12 ? "Bom dia" : hora >= 12 && hora < 18 ? "Boa tarde" : "Boa noite";

  // Primeiros passos: some quando tudo estiver feito.
  const PASSOS = [
    { feito: Boolean(perfil?.nome_estudio && perfil?.meta_mensal), href: "/painel/configuracoes", titulo: "Dados do estúdio e meta do mês", texto: "Nome do estúdio, telefone e quanto você quer faturar." },
    { feito: (totalServicos ?? 0) > 0, href: "/painel/servicos", titulo: "Serviços e preços", texto: "Fine line, fechamento, retoque... com duração e valor." },
    { feito: (totalEquipe ?? 0) > 0, href: "/painel/equipe", titulo: "Quem tatua no estúdio", texto: "Cada tatuador com uma cor na agenda e a comissão." },
    { feito: (totalClientes ?? 0) > 0, href: "/painel/clientes/novo?de=inicio", titulo: "Primeiro cliente", texto: "Nome e WhatsApp já bastam para começar." },
    { feito: (totalSessoes ?? 0) > 0, href: "/painel/agenda/nova?de=inicio", titulo: "Primeira sessão na agenda", texto: "Com valor e sinal, para o painel começar a contar." },
  ];
  const feitos = PASSOS.filter((p) => p.feito).length;

  return (
    <Pagina>
      {diasTeste !== null && (
        <Link
          href="/painel/assinatura"
          className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card border border-tinta/50 px-5 py-3 text-sm hover:border-tinta"
        >
          <span>
            Teste grátis: <strong>{diasTeste} {diasTeste === 1 ? "dia restante" : "dias restantes"}</strong>, com tudo liberado.
          </span>
          <span className="text-tinta-clara underline underline-offset-4">Ver planos</span>
        </Link>
      )}

      {vencendo !== null && (
        <Link
          href="/painel/assinatura"
          className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card border border-alerta/60 px-5 py-3 hover:border-alerta"
        >
          <span>
            Seu plano vence em <strong>{vencendo} {vencendo === 1 ? "dia" : "dias"}</strong>. Renove para não perder o acesso. Os dias que faltam são somados.
          </span>
          <span className="text-tinta-clara underline underline-offset-4">Renovar o plano</span>
        </Link>
      )}

      <header className="linha-stencil mb-6 pb-6">
        <h1 className="titulo-app text-[2rem] sm:text-[2.5rem]">
          {saudacao}
          {primeiroNome ? `, ${primeiroNome}` : ""}
        </h1>
        <p className="mt-2 text-lg text-suave">
          Hoje é {formatarDiaLongo(`${hoje}T15:00:00Z`)}.{" "}
          {doDia?.length
            ? `Você tem ${doDia.length} ${doDia.length === 1 ? "sessão" : "sessões"} hoje.`
            : "Nenhuma sessão marcada para hoje."}
        </p>
      </header>

      <nav aria-label="Ações principais" className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ATALHOS.map(({ href, rotulo, icone: I }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-16 items-center gap-3 rounded-card border border-tinta/50 px-4 py-3 text-[1.0625rem] font-semibold hover:border-tinta hover:bg-tinta/10"
          >
            <I className="size-6 shrink-0 text-tinta-clara" strokeWidth={1.75} />
            {rotulo}
          </Link>
        ))}
      </nav>

      {feitos < PASSOS.length && (
        <section aria-labelledby="primeiros-passos" className="mb-10 rounded-card border-[1.5px] border-dashed border-tinta/50">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 pt-5 sm:px-6">
            <h2 id="primeiros-passos" className="titulo-app text-2xl">
              Deixe o estúdio pronto para o dia
            </h2>
            <p className="text-suave">
              {feitos} de {PASSOS.length} feitos
            </p>
          </div>
          <ol className="mt-4 grid sm:grid-cols-2 lg:grid-cols-5">
            {PASSOS.map((p, i) => (
              <li key={p.titulo} className="border-t border-borda sm:[&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0">
                <Link href={p.href} className={`group flex h-full gap-3 p-4 hover:bg-tinta/[0.06] sm:p-5 ${p.feito ? "text-fraco" : ""}`}>
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] font-bold ${
                      p.feito ? "border-sucesso text-sucesso" : "border-dashed border-tinta text-tinta-clara"
                    }`}
                  >
                    {p.feito ? <Check className="size-3.5" strokeWidth={3} aria-label="Feito" /> : i + 1}
                  </span>
                  <span>
                    <span className={`block font-semibold ${p.feito ? "line-through" : "group-hover:underline group-hover:underline-offset-4"}`}>{p.titulo}</span>
                    <span className="mt-1 block leading-snug text-suave">{p.texto}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Painel
          titulo="Hoje"
          semPadding
          acao={
            <Link href="/painel/agenda" className="font-medium text-tinta-clara underline underline-offset-4 hover:text-texto">
              Ver a agenda
            </Link>
          }
        >
          {doDia?.length ? (
            <ol className="divide-y divide-borda">
              {doDia.map((s) => (
                <li key={s.id}>
                  <Link href={`/painel/agenda/${s.id}`} className="flex items-start gap-4 px-5 py-4 hover:bg-superficie-2">
                    <span className="w-16 shrink-0 tabular-nums">
                      <span className="block text-lg leading-tight font-bold">{formatarHora(s.inicio)}</span>
                      <span className="block text-suave">até {formatarHora(s.fim)}</span>
                    </span>
                    <span className="h-12 w-[3px] shrink-0 rounded-full" style={{ background: s.profissional_cor ?? "var(--ink-borda)" }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[1.0625rem] font-semibold">{s.cliente_nome}</p>
                      <p className="text-suave">
                        {[s.servico_nome, s.profissional_nome].filter(Boolean).join(", ") || "Sessão"}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                        {s.status && <Status cor={COR_STATUS[s.status]}>{ROTULO_STATUS[s.status]}</Status>}
                        {Number(s.saldo_devedor) > 0 && (
                          <span className="whitespace-nowrap text-alerta tabular-nums">Falta receber {formatarMoeda(s.saldo_devedor)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <p className="titulo-app text-2xl">Agenda livre hoje</p>
              <p className="mt-2 max-w-sm text-suave">Bom dia para desenhar, responder orçamentos ou encaixar alguém.</p>
              <Link href="/painel/agenda/nova?de=inicio" className="btn-secondary mt-5">
                <CalendarPlus className="size-5" /> Marcar uma sessão
              </Link>
            </div>
          )}
        </Painel>

        <div className="space-y-4">
          <Painel titulo="Atenção" semPadding>
            {alertas.length ? (
              <ul className="divide-y divide-borda">
                {alertas.map((a) => (
                  <li key={a.texto}>
                    <Link href={a.href} className="flex items-start gap-3 px-5 py-3.5 hover:bg-superficie-2">
                      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-alerta" />
                      <span className="underline-offset-4 hover:underline">{a.texto}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-suave">Nada pendente. Sinais pagos, estoque em dia e orçamentos respondidos.</p>
            )}
          </Painel>

          <Painel titulo="Próximos 7 dias" semPadding>
            {proximos?.length ? (
              <ul className="divide-y divide-borda">
                {proximos.slice(0, 6).map((s) => (
                  <li key={s.id}>
                    <Link href={`/painel/agenda/${s.id}`} className="flex flex-wrap items-center justify-between gap-x-3 px-5 py-3 hover:bg-superficie-2">
                      <span className="font-medium">{s.cliente_nome}</span>
                      <span className="shrink-0 text-suave">{formatarDataHora(s.inicio)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-suave">Nenhuma sessão marcada para a semana.</p>
            )}
          </Painel>
        </div>
      </div>

      <section aria-labelledby="resumo-mes" className="mt-10">
        <h2 id="resumo-mes" className="titulo-app mb-5 text-2xl">Dinheiro deste mês</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-5">
        <Indicador rotulo="Faturamento do mês" valor={formatarMoeda(faturamento)} detalhe={concluidasMes?.length === 1 ? "1 sessão concluída" : `${concluidasMes?.length ?? 0} sessões concluídas`} />
        <Indicador rotulo="Recebido" valor={formatarMoeda(recebido)} detalhe={`${formatarMoeda(sinais)} em sinais`} />
        <Indicador rotulo="A receber" valor={formatarMoeda(emAberto)} detalhe="De sessões já feitas" />
        <Indicador rotulo="Despesas" valor={formatarMoeda(despesas)} detalhe="Contas do estúdio no mês" />
        <Indicador rotulo="Lucro estimado" valor={formatarMoeda(faturamento - despesas)} detalhe="Faturamento menos despesas" destaque />
        </div>
      </section>

      {progresso !== null && (
        <div className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-semibold">Meta do mês</span>
            <span className="text-suave">
              {formatarMoeda(faturamento)} de {formatarMoeda(meta)} ({progresso}%)
            </span>
          </div>
          <div
            className="mt-2 h-4 overflow-hidden rounded-[2px] border border-borda"
            role="progressbar"
            aria-valuenow={progresso}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Meta do mês"
          >
            <div className="barra-cresce h-full bg-tinta" style={{ width: `${progresso}%` }} />
          </div>
        </div>
      )}
    </Pagina>
  );
}
