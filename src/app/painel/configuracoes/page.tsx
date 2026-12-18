import { Suspense } from "react";
import { contexto } from "@/lib/app";
import { Cabecalho, Carregando, Pagina, Painel } from "@/components/ui/pagina";
import { Campo, CampoMoeda, CampoTelefone, Grade } from "@/components/ui/campos";
import { Formulario } from "@/components/ui/formulario";
import { salvarPerfil } from "./actions";

export const metadata = { title: "Configurações | inkgestao" };

export default function ConfiguracoesPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const { supabase, userId } = await contexto();
  const [{ data: perfil }, { data: usuario }] = await Promise.all([
    supabase.from("perfis").select("*").eq("id", userId).single(),
    supabase.auth.getUser(),
  ]);

  return (
    <Pagina>
      <Cabecalho titulo="Configurações" descricao="Dados do estúdio e da sua conta." />

      <div className="max-w-2xl">
        <Painel titulo="Estúdio e conta">
          <Formulario acao={salvarPerfil}>
            <Grade>
              <Campo label="Seu nome" name="nome" required defaultValue={perfil?.nome} />
              <Campo label="Nome do estúdio" name="nome_estudio" opcional defaultValue={perfil?.nome_estudio} />
            </Grade>
            <Grade>
              <CampoTelefone label="WhatsApp do estúdio" name="telefone" opcional defaultValue={perfil?.telefone} />
              <CampoMoeda
                label="Meta de faturamento do mês"
                name="meta_mensal"
                opcional
                defaultValue={perfil?.meta_mensal}
                dica="Aparece como barra de progresso no painel."
              />
            </Grade>
            <p className="text-sm text-fraco">E-mail de acesso: {usuario.user?.email}</p>
          </Formulario>
        </Painel>

      </div>
    </Pagina>
  );
}
