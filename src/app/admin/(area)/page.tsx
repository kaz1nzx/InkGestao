import { Suspense } from "react";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { admin } from "@/lib/admin";
import { agoraMs } from "@/lib/app";
import { formatarData, formatarMoeda, formatarTelefone, linkWhatsApp, ROTULO_PLANO } from "@/lib/format";
import { Cabecalho, Carregando, Indicador, Pagina, Status, Vazio } from "@/components/ui/pagina";
import { cancelarPlano, darDiasTeste, darPlano } from "./actions";
import { ControlesConta } from "./controles-conta";

type Props = PageProps<"/admin">;

const DIA = 86_400_000;

const FILTROS = {
  todas: "Todas",
  teste: "Em teste",
  pago: "Assinantes",
  vencido: "Vencidas",
} as const;
type Filtro = keyof typeof FILTROS;

export default function ContasPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await admin();
  const sp = await searchParams;
  const filtro: Filtro = typeof sp.filtro === "string" && sp.filtro in FILTROS ? (sp.filtro as Filtro) : "todas";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const { data: contas, error } = await supabase.rpc("admin_contas");
  if (error) throw new Error(error.message);

  const agora = agoraMs();
  const lista = (contas ?? []).map((c) => {
    const fim = c.valido_ate ? new Date(c.valido_ate).getTime() : null;
    const situacao: "pago" | "teste" | "vencido" =
      !fim || fim <= agora ? "vencido" : c.plano === "teste" ? "teste" : "pago";
    const dias = fim ? Math.ceil((fim - agora) / DIA) : null;
    return { ...c, situacao, dias };
  });

  const total = { teste: 0, pago: 0, vencido: 0 };
  lista.forEach((c) => total[c.situacao]++);

  const termo = q.toLowerCase();
  const digitos = q.replace(/\D/g, "");
  const visiveis = lista
    .filter((c) => filtro === "todas" || c.situacao === filtro)
    .filter(
      (c) =>
        !termo ||
        [c.nome, c.nome_estudio, c.email].some((v) => v?.toLowerCase().includes(termo)) ||
        (digitos.length >= 3 && c.telefone?.replace(/\D/g, "").includes(digitos)),
    )
    // Em teste e vencidas: quem vence primeiro aparece primeiro.
    .sort((a, b) =>
      filtro === "teste" || filtro === "vencido"
        ? new Date(a.valido_ate ?? 0).getTime() - new Date(b.valido_ate ?? 0).getTime()
        : 0,
    );

  const link = (f: Filtro) => {
    const p = new URLSearchParams();
    if (f !== "todas") p.set("filtro", f);
    if (q) p.set("q", q);
    const s = p.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  return (
    <Pagina>
      <Cabecalho
        titulo="Contas"
        descricao="Todos os estúdios cadastrados, com a validade do teste ou da assinatura. Cada assinatura que você coloca entra no Financeiro."
      />

      <div className="mb-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <Indicador rotulo="Contas" valor={String(lista.length)} destaque />
        <Indicador rotulo="Em teste grátis" valor={String(total.teste)} />
        <Indicador rotulo="Assinantes ativos" valor={String(total.pago)} />
        <Indicador rotulo="Vencidas ou sem plano" valor={String(total.vencido)} />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <nav aria-label="Filtrar contas" className="flex flex-wrap gap-2">
          {(Object.keys(FILTROS) as Filtro[]).map((f) => (
            <Link
              key={f}
              href={link(f)}
              aria-current={filtro === f ? "page" : undefined}
              className={filtro === f ? "btn-primary" : "btn-secondary"}
            >
              {FILTROS[f]}
              <span className="tabular-nums">({f === "todas" ? lista.length : total[f]})</span>
            </Link>
          ))}
        </nav>
        <form className="relative min-w-64 flex-1" role="search">
          {filtro !== "todas" && <input type="hidden" name="filtro" value={filtro} />}
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fraco" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nome, estúdio, e-mail ou WhatsApp"
            className="input pl-10"
            aria-label="Buscar contas"
          />
        </form>
      </div>

      {visiveis.length === 0 ? (
        <Vazio
          icone={Users}
          titulo={q ? "Nenhuma conta encontrada" : "Nenhuma conta aqui"}
          texto={q ? `Nada com "${q}". Confira a grafia ou busque pelo e-mail.` : "Quando um estúdio se cadastrar, ele aparece nesta lista."}
        />
      ) : (
        <ul className="space-y-4">
          {visiveis.map((c) => {
            const nome = c.nome_estudio || c.nome || c.email;
            const zap = linkWhatsApp(c.telefone);
            return (
              <li key={c.id} className="rounded-card border border-borda bg-superficie">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-borda px-5 pt-4 pb-3.5">
                  <div className="min-w-0">
                    <h2 className="titulo-app text-xl">{nome}</h2>
                    {c.nome_estudio && c.nome && <p className="text-suave">{c.nome}</p>}
                  </div>
                  <Situacao situacao={c.situacao} plano={c.plano} dias={c.dias} />
                </div>

                <dl className="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Dado rotulo="E-mail">
                    <span className="break-all">{c.email}</span>
                  </Dado>
                  <Dado rotulo="WhatsApp">
                    {zap ? (
                      <a href={zap} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-tinta-clara">
                        {formatarTelefone(c.telefone!)}
                      </a>
                    ) : (
                      "Não informado"
                    )}
                  </Dado>
                  <Dado rotulo="Plano">{c.plano ? ROTULO_PLANO[c.plano] : "Sem plano"}</Dado>
                  <Dado rotulo={c.situacao === "vencido" ? "Venceu em" : "Válido até"}>
                    {c.valido_ate ? formatarData(c.valido_ate) : "Sem data"}
                  </Dado>
                  <Dado rotulo="Conta criada em">{formatarData(c.criado_em)}</Dado>
                  <Dado rotulo="Último acesso">{c.ultimo_acesso ? formatarData(c.ultimo_acesso) : "Nunca entrou"}</Dado>
                  <Dado rotulo="Já pagou ao todo">{formatarMoeda(c.total_pago)}</Dado>
                  <Dado rotulo="Uso do sistema">
                    {c.clientes} {c.clientes === 1 ? "cliente" : "clientes"}, {c.sessoes} {c.sessoes === 1 ? "sessão" : "sessões"}
                  </Dado>
                </dl>

                <div className="border-t border-borda px-5 py-4">
                  <ControlesConta
                    nome={nome}
                    situacao={c.situacao}
                    darPlano={darPlano.bind(null, c.id)}
                    darDiasTeste={darDiasTeste.bind(null, c.id)}
                    cancelarPlano={cancelarPlano.bind(null, c.id)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Pagina>
  );
}

function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-fraco">{rotulo}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function Situacao({ situacao, plano, dias }: { situacao: "pago" | "teste" | "vencido"; plano: string | null; dias: number | null }) {
  if (situacao === "vencido") {
    const texto = !plano ? "Sem plano" : plano === "teste" ? "Teste vencido" : "Assinatura vencida";
    const ha = dias !== null && dias < 0 ? `, há ${-dias} ${dias === -1 ? "dia" : "dias"}` : "";
    return <Status cor="bg-erro">{texto + ha}</Status>;
  }
  const faltam = `falta${dias === 1 ? "" : "m"} ${dias} ${dias === 1 ? "dia" : "dias"}`;
  if (situacao === "teste") return <Status cor="bg-alerta">Em teste, {faltam}</Status>;
  return <Status cor="bg-sucesso">Assinante, {faltam}</Status>;
}
