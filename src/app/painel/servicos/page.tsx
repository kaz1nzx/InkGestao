import { Suspense } from "react";
import { Tags, Trash2 } from "lucide-react";
import { contexto } from "@/lib/app";
import { formatarMoeda } from "@/lib/format";
import { Cabecalho, Carregando, Pagina, Painel, Vazio , RotuloAbrir } from "@/components/ui/pagina";
import { AreaTexto, Caixa, Campo, CampoMoeda, Grade } from "@/components/ui/campos";
import { BotaoConfirmar, Formulario } from "@/components/ui/formulario";
import type { Tables } from "@/lib/database.types";
import { apagarServico, salvarServico } from "./actions";

export const metadata = { title: "Serviços | inkgestao" };

export default function ServicosPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}

function CamposServico({ s }: { s?: Tables<"servicos"> }) {
  return (
    <>
      <Campo label="Nome do serviço" name="nome" required defaultValue={s?.nome} placeholder="Ex.: Fine line pequena" />
      <Grade>
        <CampoMoeda label="Preço base" name="preco" defaultValue={s?.preco} />
        <Campo label="Duração (minutos)" name="duracao_minutos" type="number" min={5} step="5" defaultValue={s?.duracao_minutos} placeholder="60" />
      </Grade>
      <AreaTexto label="Descrição" name="descricao" opcional rows={2} defaultValue={s?.descricao} />
      {s && <Caixa label="Disponível para agendar" name="ativo" defaultChecked={s.ativo} />}
    </>
  );
}

async function Conteudo() {
  const { supabase } = await contexto();
  const { data: servicos } = await supabase.from("servicos").select("*").order("ativo", { ascending: false }).order("nome");

  return (
    <Pagina>
      <Cabecalho
        titulo="Serviços"
        descricao="O que o estúdio faz, com preço e duração. Ao marcar uma sessão, esses valores já vêm preenchidos."
      />

      <div className="grid items-start gap-4 lg:grid-cols-[1.3fr_1fr]">
        {servicos?.length ? (
          <Painel titulo={`${servicos.length} ${servicos.length === 1 ? "serviço" : "serviços"}`} semPadding>
            <ul className="divide-y divide-borda">
              {servicos.map((s) => (
                <li key={s.id}>
                  <details className="group/abre">
                    <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-superficie-2 [&::-webkit-details-marker]:hidden">
                      <div className="min-w-0 flex-1">
                        <p className={`font-semibold ${s.ativo ? "" : "text-fraco line-through"}`}>{s.nome}</p>
                        <p className="text-suave">
                          {s.duracao_minutos} min{s.descricao ? `, ${s.descricao}` : ""}
                        </p>
                      </div>
                      <span className="text-lg font-bold">{formatarMoeda(s.preco)}</span>
                      <RotuloAbrir />
                    </summary>
                    <div className="space-y-4 border-t border-borda bg-preto/40 p-5">
                      <Formulario acao={salvarServico.bind(null, s.id)} botao="Salvar serviço">
                        <CamposServico s={s} />
                      </Formulario>
                      <BotaoConfirmar acao={apagarServico.bind(null, s.id)} pergunta={`Apagar o serviço "${s.nome}"? Sessões antigas ficam sem serviço definido.`}>
                        <Trash2 className="size-4" /> Apagar serviço
                      </BotaoConfirmar>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </Painel>
        ) : (
          <Vazio
            icone={Tags}
            titulo="Nenhum serviço ainda"
            texto="Cadastre os trabalhos que você mais faz, como fine line pequena, fechamento de braço ou retoque."
          />
        )}

        <Painel titulo="Adicionar serviço">
          <Formulario acao={salvarServico.bind(null, null)} botao="Adicionar serviço" limpar>
            <CamposServico />
          </Formulario>
        </Painel>
      </div>
    </Pagina>
  );
}
