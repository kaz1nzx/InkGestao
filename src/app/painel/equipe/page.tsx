import { Suspense } from "react";
import { Trash2, UsersRound } from "lucide-react";
import { contexto } from "@/lib/app";
import { Cabecalho, Carregando, Pagina, Painel, Vazio , RotuloAbrir } from "@/components/ui/pagina";
import { Caixa, Campo, CampoTelefone, Grade } from "@/components/ui/campos";
import { BotaoConfirmar, Formulario } from "@/components/ui/formulario";
import type { Tables } from "@/lib/database.types";
import { apagarProfissional, salvarProfissional } from "./actions";

export const metadata = { title: "Equipe | inkgestao" };

const CORES = ["#f2f2f2", "#38bdf8", "#22c55e", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6", "#e5e7eb"];

export default function EquipePage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}

function CamposProfissional({ p }: { p?: Tables<"profissionais"> }) {
  return (
    <>
      <Grade>
        <Campo label="Nome" name="nome" required defaultValue={p?.nome} />
        <CampoTelefone label="WhatsApp" name="telefone" opcional defaultValue={p?.telefone} />
      </Grade>
      <Grade>
        <Campo
          label="Comissão do tatuador"
          name="comissao_percentual"
          inputMode="decimal"
          defaultValue={p?.comissao_percentual ? String(p.comissao_percentual).replace(".", ",") : undefined}
          placeholder="0"
          dica="Percentual sobre o que o cliente pagou nas sessões dele."
        />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Cor na agenda</legend>
          <div className="flex flex-wrap gap-2">
            {CORES.map((cor) => (
              <label key={cor} className="cursor-pointer">
                <input type="radio" name="cor" value={cor} defaultChecked={(p?.cor ?? CORES[0]) === cor} className="peer sr-only" />
                <span
                  className="block size-8 rounded-full ring-offset-2 ring-offset-superficie peer-checked:ring-2 peer-checked:ring-texto peer-focus-visible:ring-2 peer-focus-visible:ring-tinta-clara"
                  style={{ background: cor }}
                  aria-label={cor}
                />
              </label>
            ))}
          </div>
        </fieldset>
      </Grade>
      {p && <Caixa label="Atendendo no estúdio" name="ativo" defaultChecked={p.ativo} dica="Desmarque para tirar da agenda sem perder o histórico." />}
    </>
  );
}

async function Conteudo() {
  const { supabase } = await contexto();
  const { data: equipe } = await supabase.from("profissionais").select("*").order("ativo", { ascending: false }).order("nome");

  return (
    <Pagina>
      <Cabecalho
        titulo="Equipe"
        descricao="Tatuadores que atendem no estúdio, com a cor na agenda e a regra de comissão de cada um."
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div>
          {equipe?.length ? (
            <ul className="space-y-3">
              {equipe.map((p) => (
                <li key={p.id}>
                  <details className="group/abre rounded-card border border-borda bg-superficie">
                    <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="size-4 shrink-0 rounded-full" style={{ background: p.cor }} aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className={`text-[1.0625rem] font-semibold ${p.ativo ? "" : "text-fraco line-through"}`}>{p.nome}</p>
                        <p className="text-suave">
                          Comissão de {Number(p.comissao_percentual).toLocaleString("pt-BR")}%
                          {!p.ativo && ", fora da agenda"}
                        </p>
                      </div>
                      <RotuloAbrir />
                    </summary>
                    <div className="border-t border-borda p-5">
                      <Formulario acao={salvarProfissional.bind(null, p.id)} botao="Salvar">
                        <CamposProfissional p={p} />
                      </Formulario>
                      <div className="mt-4 border-t border-borda pt-4">
                        <BotaoConfirmar
                          acao={apagarProfissional.bind(null, p.id)}
                          pergunta={`Remover ${p.nome}? As sessões continuam no histórico, sem tatuador definido. Os acertos dele saem de Comissões, mas o que já foi pago continua nas despesas. Se ele só saiu do estúdio, prefira desativar.`}
                        >
                          <Trash2 className="size-4" /> Remover da equipe
                        </BotaoConfirmar>
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <Vazio
              icone={UsersRound}
              titulo="Ninguém na equipe ainda"
              texto="Se você trabalha sozinho, cadastre só você. A agenda e as comissões passam a separar por tatuador."
            />
          )}
        </div>

        <Painel titulo="Adicionar tatuador">
          <Formulario acao={salvarProfissional.bind(null, null)} botao="Adicionar">
            <CamposProfissional />
          </Formulario>
        </Painel>
      </div>

      <p className="mt-8 max-w-2xl text-sm text-fraco">
        Por enquanto só o dono da conta entra no sistema. O acesso individual para cada tatuador, com permissões por
        função, fica para a próxima etapa.
      </p>
    </Pagina>
  );
}
