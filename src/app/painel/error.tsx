"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Pagina, Vazio } from "@/components/ui/pagina";

// Erro inesperado dentro do sistema: diz o que aconteceu e oferece tentar de novo.
export default function ErroPainel({ error, retry }: { error: unknown; retry: () => void }) {
  const codigo = error instanceof Error && "digest" in error ? String(error.digest) : null;
  return (
    <Pagina estreita>
      <Vazio
        icone={TriangleAlert}
        titulo="Esta tela não carregou"
        texto={`O servidor não conseguiu buscar os dados${codigo ? ` (código ${codigo})` : ""}. Tente carregar de novo; se continuar, avise o suporte com esse código.`}
        acao={
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => retry()} className="btn-primary">
              Carregar de novo
            </button>
            <Link href="/painel" className="btn-secondary">
              Voltar ao painel
            </Link>
          </div>
        }
      />
    </Pagina>
  );
}
