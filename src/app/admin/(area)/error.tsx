"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Pagina, Vazio } from "@/components/ui/pagina";

export default function ErroAdmin({ error, retry }: { error: unknown; retry: () => void }) {
  const codigo = error instanceof Error && "digest" in error ? String(error.digest) : null;
  return (
    <Pagina estreita>
      <Vazio
        icone={TriangleAlert}
        titulo="Esta tela não carregou"
        texto={`O banco não devolveu os dados${codigo ? ` (código ${codigo})` : ""}. Se a sessão expirou, entre de novo como administrador.`}
        acao={
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => retry()} className="btn-primary">
              Carregar de novo
            </button>
            <Link href="/admin/login" className="btn-secondary">
              Entrar de novo
            </Link>
          </div>
        }
      />
    </Pagina>
  );
}
