import { Suspense } from "react";
import Link from "next/link";
import { ClipboardSignature, Plus, TriangleAlert } from "lucide-react";
import { contexto } from "@/lib/app";
import { alertas, type Respostas } from "@/lib/anamnese";
import { formatarDataHora } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Vazio } from "@/components/ui/pagina";

export const metadata = { title: "Anamnese e termos | inkgestao" };

export default function AnamnesePage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Lista />
    </Suspense>
  );
}

async function Lista() {
  const { supabase } = await contexto();
  const { data: fichas } = await supabase
    .from("anamneses")
    .select("id, assinado_em, respostas, autoriza_imagem, clientes(nome)")
    .order("assinado_em", { ascending: false })
    .limit(100);

  return (
    <Pagina>
      <Cabecalho
        titulo="Anamnese e termos"
        descricao="Fichas de saúde e termos assinados. Depois de assinada, a ficha não pode ser alterada."
        acoes={
          <Link href="/painel/anamnese/nova" className="btn-primary">
            <Plus className="size-4" /> Nova ficha
          </Link>
        }
      />
      {fichas?.length ? (
        <ul className="divide-y divide-borda overflow-hidden rounded-card border border-borda bg-superficie">
          {fichas.map((f) => {
            const risco = alertas(f.respostas as Respostas).length;
            return (
              <li key={f.id}>
                <Link href={`/painel/anamnese/${f.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-superficie-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{f.clientes?.nome}</p>
                    <p className="text-sm text-fraco">Assinada em {formatarDataHora(f.assinado_em)}</p>
                  </div>
                  {risco > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-alerta">
                      <TriangleAlert className="size-4" /> {risco} {risco === 1 ? "alerta" : "alertas"}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <Vazio
          icone={ClipboardSignature}
          titulo="Nenhuma ficha assinada"
          texto="Antes da primeira sessão, peça ao cliente para preencher a ficha de saúde e assinar o termo."
          acao={<Link href="/painel/anamnese/nova" className="btn-primary">Preencher ficha</Link>}
        />
      )}
    </Pagina>
  );
}
