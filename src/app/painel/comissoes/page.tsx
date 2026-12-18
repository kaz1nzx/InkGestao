import { Suspense } from "react";
import Link from "next/link";
import { Percent, Trash2 } from "lucide-react";
import { contexto, hojeSP, mesValido, limitesDoMes, somarDias } from "@/lib/app";
import { formatarData, formatarMesAno, formatarMoeda } from "@/lib/format";
import { Cabecalho, Carregando, Navegador, Pagina, Painel, Vazio } from "@/components/ui/pagina";
import { Campo, CampoMoeda, Grade } from "@/components/ui/campos";
import { BotaoConfirmar, Formulario } from "@/components/ui/formulario";
import { apagarAcerto, registrarAcerto } from "./actions";

export const metadata = { title: "Comissões | inkgestao" };

type Props = PageProps<"/painel/comissoes">;

export default function ComissoesPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { supabase } = await contexto();
  const sp = await searchParams;
  const hoje = hojeSP();
  const mes = mesValido(sp.mes) ? sp.mes : hoje.slice(0, 7);
  const { primeiro, ultimo } = limitesDoMes(`${mes}-01`);

  const [{ data: linhas }, { data: acertos }] = await Promise.all([
    supabase.rpc("comissoes_periodo", { p_de: primeiro, p_ate: ultimo }),
    supabase
      .from("acertos")
      .select("id, valor, pago_em, periodo_inicio, periodo_fim, profissional_id, profissionais(nome)")
      .gte("periodo_inicio", primeiro)
      .lte("periodo_fim", ultimo)
      .order("pago_em", { ascending: false }),
  ]);

  const totalComissao = (linhas ?? []).reduce((t, l) => t + Number(l.comissao), 0);
  const totalPago = (linhas ?? []).reduce((t, l) => t + Number(l.ja_acertado), 0);

  return (
    <Pagina>
      <Cabecalho
        titulo="Comissões"
        descricao="Calculadas sobre o que cada cliente pagou nas sessões do tatuador, no mês do pagamento. Quando você registra um acerto, o valor entra sozinho nas despesas do Financeiro."
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Navegador
          anterior={`/painel/comissoes?mes=${limitesDoMes(somarDias(primeiro, -1)).primeiro.slice(0, 7)}`}
          proximo={`/painel/comissoes?mes=${somarDias(ultimo, 1).slice(0, 7)}`}
          hoje={`/painel/comissoes?mes=${hoje.slice(0, 7)}`}
          rotulo={formatarMesAno(primeiro)}
        />
        <p className="text-sm text-suave">
          A pagar: <strong className="text-texto tabular-nums">{formatarMoeda(Math.max(totalComissao - totalPago, 0))}</strong>
        </p>
      </div>

      {!linhas?.length ? (
        <Vazio
          icone={Percent}
          titulo="Nenhum tatuador cadastrado"
          texto="Cadastre a equipe com o percentual de cada um e escolha o tatuador ao agendar as sessões."
          acao={<Link href="/painel/equipe" className="btn-primary">Cadastrar equipe</Link>}
        />
      ) : (
        <div className="space-y-3">
          {linhas.map((l) => {
            const falta = Math.max(Number(l.comissao) - Number(l.ja_acertado), 0);
            return (
              <section key={l.profissional_id} className="rounded-card border border-borda bg-superficie">
                <div className="grid grid-cols-2 items-center gap-4 px-5 py-4 sm:grid-cols-[1.5fr_repeat(4,1fr)]">
                  <span className="col-span-2 flex items-center gap-3 sm:col-span-1">
                    <span className="size-4 rounded-full" style={{ background: l.cor }} aria-hidden="true" />
                    <span className="text-[1.0625rem] font-semibold">{l.nome}</span>
                    <span className="text-suave">{Number(l.percentual).toLocaleString("pt-BR")}%</span>
                  </span>
                  <Dado rotulo="Sessões pagas" valor={String(l.sessoes)} />
                  <Dado rotulo="Recebido" valor={formatarMoeda(l.recebido)} />
                  <Dado rotulo="Comissão" valor={formatarMoeda(l.comissao)} />
                  <Dado rotulo={falta > 0 ? "Falta acertar" : "Acertado"} valor={formatarMoeda(falta > 0 ? falta : l.ja_acertado)} destaque={falta > 0} />
                </div>
                <div className="border-t border-borda p-5">
                  <h3 className="mb-3 font-semibold">Registrar pagamento feito a {l.nome}</h3>
                  <Formulario acao={registrarAcerto.bind(null, l.profissional_id, primeiro, ultimo)} botao="Registrar acerto" limpar>
                    <Grade>
                      <CampoMoeda label="Valor pago ao tatuador" name="valor" required defaultValue={falta || null} />
                      <Campo label="Pago em" name="pago_em" type="date" required defaultValue={hoje} />
                    </Grade>
                  </Formulario>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {acertos && acertos.length > 0 && (
        <Painel titulo="Acertos registrados no mês" semPadding className="mt-6">
          <ul className="divide-y divide-borda">
            {acertos.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                <span className="flex-1">{a.profissionais?.nome}</span>
                <span className="text-suave">pago em {formatarData(a.pago_em)}</span>
                <span className="tabular-nums">{formatarMoeda(a.valor)}</span>
                <BotaoConfirmar acao={apagarAcerto.bind(null, a.id)} pergunta="Apagar este acerto?" className="btn-ghost px-2 text-fraco">
                  <Trash2 className="size-4" />
                  <span className="sr-only">Apagar</span>
                </BotaoConfirmar>
              </li>
            ))}
          </ul>
        </Painel>
      )}
    </Pagina>
  );
}

function Dado({ rotulo, valor, destaque }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <span>
      <span className="block text-suave">{rotulo}</span>
      <span className={`block text-lg font-semibold tabular-nums ${destaque ? "text-tinta-clara" : ""}`}>{valor}</span>
    </span>
  );
}
