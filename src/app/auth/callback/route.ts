import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Para onde os links de e-mail do Supabase mandam a pessoa: confirmação de cadastro ou senha nova.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  // Só este destino é aceito; qualquer outro valor é ignorado.
  const senhaNova = searchParams.get("next") === "/nova-senha";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${senhaNova ? "/nova-senha" : "/painel"}`);
  }

  return NextResponse.redirect(`${origin}${senhaNova ? "/esqueci-senha?erro=link" : "/login"}`);
}
