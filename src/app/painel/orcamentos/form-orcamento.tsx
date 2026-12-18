import { AreaTexto, Caixa, Campo, CampoMoeda, Grade, Selecao } from "@/components/ui/campos";
import { Formulario } from "@/components/ui/formulario";
import type { Tables } from "@/lib/database.types";
import { salvarOrcamento } from "./actions";

type Opcao = { id: string; nome: string };

export function FormOrcamento({
  orcamento,
  clientes,
  profissionais,
  clienteId,
}: {
  orcamento?: Tables<"orcamentos">;
  clientes: Opcao[];
  profissionais: Opcao[];
  clienteId?: string;
}) {
  const o = orcamento;
  return (
    <Formulario acao={salvarOrcamento.bind(null, o?.id ?? null)} botao={o ? "Salvar orçamento" : "Criar orçamento"}>
      <Grade>
        <Selecao
          label="Cliente"
          name="cliente_id"
          required
          vazio="Escolha o cliente"
          defaultValue={o?.cliente_id ?? clienteId}
          opcoes={clientes.map((c) => ({ valor: c.id, rotulo: c.nome }))}
        />
        <Selecao
          label="Tatuador"
          name="profissional_id"
          opcional
          vazio="A definir"
          defaultValue={o?.profissional_id}
          opcoes={profissionais.map((p) => ({ valor: p.id, rotulo: p.nome }))}
        />
      </Grade>
      <AreaTexto
        label="Ideia da tattoo"
        name="ideia"
        required
        rows={3}
        defaultValue={o?.ideia}
        placeholder="O que o cliente quer, significado, referências que mandou…"
      />
      <Grade colunas={3}>
        <Campo label="Estilo" name="estilo" opcional defaultValue={o?.estilo} placeholder="Fine line, old school…" />
        <Campo label="Local do corpo" name="local_corpo" opcional defaultValue={o?.local_corpo} placeholder="Antebraço" />
        <Campo label="Tamanho" name="tamanho" opcional defaultValue={o?.tamanho} placeholder="12 cm" />
      </Grade>
      <Caixa label="Colorida" name="colorida" defaultChecked={o?.colorida} dica="Desmarcado = preto e cinza." />
      <Grade>
        <CampoMoeda label="Valor total do projeto" name="valor_total" defaultValue={o?.valor_total} />
        <CampoMoeda label="Sinal" name="valor_sinal" defaultValue={o?.valor_sinal} />
      </Grade>
      <Grade>
        <Campo
          label="Sessões estimadas"
          name="sessoes_estimadas"
          type="number"
          min={1}
          defaultValue={o?.sessoes_estimadas}
          placeholder="1"
          dica="Projetos grandes ou fechamentos levam várias sessões."
        />
        <Campo label="Válido até" name="validade" type="date" opcional defaultValue={o?.validade} dica="Se vazio, vale por 15 dias." />
      </Grade>
      <AreaTexto label="Observações internas" name="observacoes" opcional rows={2} defaultValue={o?.observacoes} />
    </Formulario>
  );
}
