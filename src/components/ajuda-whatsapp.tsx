import { linkWhatsApp } from "@/lib/format";
import { WHATSAPP_VENDAS } from "@/lib/plano";

/** Saída para quem não consegue abrir o e-mail da conta. */
export function AjudaWhatsApp({ mensagem }: { mensagem: string }) {
  const zap = linkWhatsApp(WHATSAPP_VENDAS, mensagem);
  if (!zap) return null;
  return (
    <p className="text-suave">
      Não consegue abrir esse e-mail?{" "}
      <a href={zap} target="_blank" rel="noreferrer" className="font-medium text-tinta-clara underline underline-offset-4">
        Fale com a gente pelo WhatsApp
      </a>
    </p>
  );
}
