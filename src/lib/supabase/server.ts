import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";

// Cliente para Server Components, Server Actions e Route Handlers.
export async function createClient() {
  // Tudo que usa o Supabase depende da sessão de quem está acessando:
  // nunca entra no HTML estático (e o client lê Date.now() por dentro).
  await io();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Chamado de um Server Component: não dá para gravar cookies aqui.
            // Tudo bem, porque o proxy (src/proxy.ts) renova a sessão.
          }
        },
      },
    },
  );
}
