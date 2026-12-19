import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { sessao } from "@/lib/app";
import { pagamentoAutomaticoAtivo, valorDoPlano } from "@/lib/asaas";
import { formatarMoeda } from "@/lib/format";
import { PLANO_PRO, type Ciclo } from "@/lib/plano";
import { Cabecalho, Carregando, Pagina, Painel } from "@/components/ui/pagina";
import { Campo } from "@/components/ui/campos";
import { Formulario } from "@/components/ui/formulario";
import { pagarPlano } from "../actions";

export const metadata = { title: "Pagar o plano | inkgestao" };

type Props = PageProps<"/painel/assinatura/pagar">;

export default function PagarPage(props: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { plano } = await searchParams;
  if (typeof plano !== "string" || !(plano in PLANO_PRO.ciclos)) notFound();
  const ciclo = PLANO_PRO.ciclos[plano as Ciclo];

  const { supabase, userId } = await sessao();
  const { data: perfil } = await supabase.from("perfis").select("asaas_customer_id").eq("id", userId).single();
  const ativo = pagamentoAutomaticoAtivo();
  const { valor, testando } = valorDoPlano(plano, ciclo.total);

  return (
    <Pagina estreita>
      <Cabecalho
        titulo={`Plano Pro ${ciclo.rotulo.toLowerCase()}`}
        voltar={{ href: "/painel/assinatura", rotulo: "Minha assinatura" }}
        descricao="Você paga na página segura do Asaas, por Pix, cartão ou boleto. Assim que o pagamento é confirmado, o plano é liberado sozinho. O boleto pode levar alguns dias."
      />

      <Painel>
        <p className="text-sm text-fraco">Total a pagar</p>
        <p className="mt-1 text-4xl font-bold tabular-nums">{formatarMoeda(valor)}</p>
        {testando && (
          <p className="mt-2 rounded-[4px] border border-alerta/40 bg-alerta/10 px-3 py-2 text-amber-200">
            Modo de teste: valor reduzido só para testar o pagamento. O preço normal é {formatarMoeda(ciclo.total)}.
          </p>
        )}
        <p className="mt-1 text-suave">
          {ciclo.meses === 1 ? "Vale por 1 mês." : `Vale por ${ciclo.meses} meses, ${formatarMoeda(ciclo.equivalenteMensal)} por mês.`} Se ainda tiver dias do plano
          atual, eles são somados.
        </p>

        {ativo ? (
          <Formulario acao={pagarPlano.bind(null, plano as Ciclo)} botao="Ir para o pagamento" className="mt-6 space-y-4">
            {!perfil?.asaas_customer_id && (
              <Campo
                label="CPF ou CNPJ de quem vai pagar"
                name="cpf_cnpj"
                required
                inputMode="numeric"
                autoComplete="off"
                dica="O Asaas exige para emitir a cobrança. Usamos só para isso."
              />
            )}
          </Formulario>
        ) : (
          <p className="mt-6 rounded-[4px] border border-borda px-4 py-3 text-suave">
            O pagamento pelo site ainda não está ligado. Volte e use o botão do WhatsApp.
          </p>
        )}

        <p className="mt-6 flex items-start gap-2 text-sm text-suave">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} />
          Os dados do cartão são digitados no Asaas. O inkgestao nunca vê nem guarda número de cartão. Na primeira compra você tem {PLANO_PRO.garantiaDias} dias para pedir o dinheiro de volta.
        </p>
      </Painel>
      <p className="mt-4 text-sm text-fraco">
        Prefere pagar combinando pelo WhatsApp? <Link href="/painel/assinatura" className="underline underline-offset-4">Volte e use o botão de WhatsApp</Link>.
      </p>
    </Pagina>
  );
}
