import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/**
 * Cliente com a chave de serviço: ignora as regras de acesso do banco.
 * Só para o servidor (aviso de pagamento e criação de cobrança). Nunca use em
 * página que mostra dados de quem está logado, e nunca coloque NEXT_PUBLIC_ nessa chave.
 */
export function clienteDeServico() {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente.");
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
