import { Suspense } from "react";
import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { contexto } from "@/lib/app";
import { formatarData, formatarTelefone } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Vazio } from "@/components/ui/pagina";

export const metadata = { title: "Clientes | inkgestao" };

export default function ClientesPage(props: PageProps<"/painel/clientes">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Lista searchParams={props.searchParams} />
    </Suspense>
  );
}

const MAXIMO = 200; // clientes mostrados de uma vez

async function Lista({ searchParams }: { searchParams: PageProps<"/painel/clientes">["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  let consulta = supabase
    .from("clientes")
    .select("id, nome, telefone, instagram, data_nascimento, created_at", { count: "exact" })
    .order("nome")
    .limit(MAXIMO);
  if (q) {
    const termo = q.replace(/[%,()]/g, " ").trim();
    const filtros = [`nome.ilike.%${termo}%`, `instagram.ilike.%${termo.replace(/^@/, "")}%`];
    // Telefone: compara só os dígitos, com ou sem parênteses, espaço e traço ("15996448521" acha "(15) 99644-8521").
    const digitos = q.replace(/\D/g, "");
    if (digitos.length >= 3) filtros.push(`telefone.ilike.%${digitos.split("").join("%")}%`);
    consulta = consulta.or(filtros.join(","));
  }
  const { data: clientes, count } = await consulta;
  const total = count ?? 0;

  // Aniversariantes do mês (pela data de nascimento)
  const mesAtual = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }).slice(5, 7);
  const aniversariantes = new Set(
    (clientes ?? []).filter((c) => c.data_nascimento?.slice(5, 7) === mesAtual).map((c) => c.id),
  );

  return (
    <Pagina>
      <Cabecalho
        titulo="Clientes"
        descricao={`${total} ${q ? "encontrado" : "cadastrado"}${total === 1 ? "" : "s"}`}
        acoes={
          <Link href="/painel/clientes/novo" className="btn-primary">
            <Plus className="size-5" /> Cadastrar cliente
          </Link>
        }
      />

      <form className="relative mb-5" role="search">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fraco" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome, WhatsApp ou Instagram"
          className="input pl-10"
          aria-label="Buscar clientes"
        />
      </form>

      {clientes && clientes.length > 0 ? (
        <ul className="divide-y divide-borda overflow-hidden rounded-card border border-borda bg-superficie">
          {clientes.map((c) => (
            <li key={c.id}>
              <Link href={`/painel/clientes/${c.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-superficie-2">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-superficie-2 text-sm font-semibold text-tinta-clara">
                  {c.nome.trim().charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {c.nome}
                    {aniversariantes.has(c.id) && (
                      <span className="ml-2 rounded-full bg-tinta/15 px-2 py-0.5 text-xs font-medium text-tinta-clara">
                        aniversário este mês
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-fraco">
                    {[c.telefone && formatarTelefone(c.telefone), c.instagram && `@${c.instagram}`].filter(Boolean).join(", ") || "Sem contato"}
                  </p>
                </div>
                <span className="hidden text-sm text-fraco sm:block">desde {formatarData(c.created_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Vazio
          icone={Users}
          titulo={q ? "Ninguém encontrado" : "Nenhum cliente ainda"}
          texto={q ? `Nada com "${q}". Confira a grafia ou busque pelo telefone.` : "Cadastre seus clientes para montar o histórico de cada um."}
          acao={!q && <Link href="/painel/clientes/novo" className="btn-primary">Cadastrar o primeiro</Link>}
        />
      )}
      {total > MAXIMO && (
        <p className="mt-4 text-suave">Mostrando os primeiros {MAXIMO}, em ordem alfabética. Para achar os outros, use a busca.</p>
      )}
    </Pagina>
  );
}
