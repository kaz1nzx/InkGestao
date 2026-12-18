import Link from "next/link";
import { SearchX } from "lucide-react";
import { Pagina, Vazio } from "@/components/ui/pagina";

export default function NaoEncontrado() {
  return (
    <Pagina estreita>
      <Vazio
        icone={SearchX}
        titulo="Não encontramos esse registro"
        texto="Ele pode ter sido apagado, ou o endereço está incompleto. Volte para o painel e abra de novo pela lista."
        acao={
          <Link href="/painel" className="btn-primary">
            Voltar ao painel
          </Link>
        }
      />
    </Pagina>
  );
}
