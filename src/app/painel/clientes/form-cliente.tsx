import { AreaTexto, Campo, Grade } from "@/components/ui/campos";
import { Formulario } from "@/components/ui/formulario";
import type { Tables } from "@/lib/database.types";
import { salvarCliente } from "./actions";

export function FormCliente({ cliente, voltar }: { cliente?: Tables<"clientes">; voltar?: string }) {
  return (
    <Formulario acao={salvarCliente.bind(null, cliente?.id ?? null)} botao={cliente ? "Salvar alterações" : "Cadastrar cliente"}>
      {voltar && <input type="hidden" name="voltar" value={voltar} />}
      <Campo label="Nome" name="nome" required defaultValue={cliente?.nome} autoComplete="off" />
      <Grade>
        <Campo label="WhatsApp" name="telefone" type="tel" inputMode="tel" opcional defaultValue={cliente?.telefone} placeholder="(11) 90000-0000" />
        <Campo label="Instagram" name="instagram" opcional defaultValue={cliente?.instagram} placeholder="@usuario" />
        <Campo label="E-mail" name="email" type="email" opcional defaultValue={cliente?.email} />
        <Campo label="Data de nascimento" name="data_nascimento" type="date" opcional defaultValue={cliente?.data_nascimento} />
      </Grade>
      <AreaTexto
        label="Observações"
        name="observacoes"
        opcional
        defaultValue={cliente?.observacoes}
        placeholder="Como conheceu o estúdio, preferências, tattoos anteriores…"
      />
    </Formulario>
  );
}
