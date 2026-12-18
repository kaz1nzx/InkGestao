"use client";

import Link from "next/link";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { AreaTexto, Caixa, Campo, CampoMoeda, Grade, Selecao } from "@/components/ui/campos";
import { Formulario } from "@/components/ui/formulario";
import { salvarSessao } from "./actions";

type Opcao = { id: string; nome: string };
type Servico = Opcao & { preco: number; duracao_minutos: number };

export type ValoresSessao = {
  cliente_id?: string | null;
  servico_id?: string | null;
  profissional_id?: string | null;
  orcamento_id?: string | null;
  data?: string;
  hora?: string;
  duracao?: number;
  valor_total?: number | null;
  valor_sinal?: number | null;
  observacoes?: string | null;
};

export function FormSessao({
  id,
  clientes,
  servicos,
  profissionais,
  valores,
}: {
  id: string | null;
  clientes: Opcao[];
  servicos: Servico[];
  profissionais: Opcao[];
  valores: ValoresSessao;
}) {
  // Ao escolher um serviço, preço e duração vêm preenchidos (podem ser ajustados).
  // A key força o React a remontar os campos com os novos valores padrão.
  const [padrao, setPadrao] = useState({
    duracao: valores.duracao,
    valor_total: valores.valor_total ?? null,
    versao: 0,
  });

  return (
    <Formulario acao={salvarSessao.bind(null, id)} botao={id ? "Salvar alterações" : "Agendar sessão"}>
      {valores.orcamento_id && <input type="hidden" name="orcamento_id" value={valores.orcamento_id} />}

      <div>
        <Selecao
          label="Cliente"
          name="cliente_id"
          required
          vazio="Escolha o cliente"
          defaultValue={valores.cliente_id}
          opcoes={clientes.map((c) => ({ valor: c.id, rotulo: c.nome }))}
        />
        {!id && (
          <Link
            href="/painel/clientes/novo?voltar=/painel/agenda/nova"
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-tinta-clara hover:underline"
          >
            <UserPlus className="size-4" /> Cadastrar cliente novo
          </Link>
        )}
      </div>

      <Grade>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Serviço <span className="font-normal text-fraco">(opcional)</span>
          </span>
          <select
            name="servico_id"
            defaultValue={valores.servico_id ?? ""}
            className="input"
            onChange={(e) => {
              const s = servicos.find((x) => x.id === e.target.value);
              if (s) setPadrao((p) => ({ duracao: s.duracao_minutos, valor_total: s.preco, versao: p.versao + 1 }));
            }}
          >
            <option value="">Sem serviço definido</option>
            {servicos.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
        </label>
        <Selecao
          label="Tatuador"
          name="profissional_id"
          opcional
          vazio={profissionais.length ? "Sem tatuador definido" : "Cadastre a equipe em Equipe"}
          defaultValue={valores.profissional_id}
          opcoes={profissionais.map((p) => ({ valor: p.id, rotulo: p.nome }))}
        />
      </Grade>

      <Grade colunas={3}>
        <Campo label="Data" name="data" type="date" required defaultValue={valores.data} />
        <Campo label="Início" name="hora" type="time" required step="900" defaultValue={valores.hora} />
        <Campo
          key={`d${padrao.versao}`}
          label="Duração (min)"
          name="duracao"
          type="number"
          min={15}
          step="15"
          defaultValue={padrao.duracao}
          placeholder="60"
        />
      </Grade>

      <Grade>
        <CampoMoeda key={`v${padrao.versao}`} label="Valor total" name="valor_total" defaultValue={padrao.valor_total} />
        <CampoMoeda
          label="Sinal"
          name="valor_sinal"
          defaultValue={valores.valor_sinal}
          dica="Com sinal, a sessão fica aguardando até o pagamento."
        />
      </Grade>

      <AreaTexto
        label="Observações"
        name="observacoes"
        opcional
        defaultValue={valores.observacoes}
        placeholder="Local do corpo, tamanho, referência combinada…"
      />

      <Caixa
        label="É um encaixe"
        name="encaixe"
        dica="Permite marcar mesmo se o tatuador já tiver outra sessão nesse horário."
      />
    </Formulario>
  );
}
