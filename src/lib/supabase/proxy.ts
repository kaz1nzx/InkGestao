import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";

// Área logada do estúdio. Todo o resto (landing, login, cadastro) é público.
const ROTAS_PROTEGIDAS = ["/painel"];
const ROTAS_DE_ENTRADA = ["/login", "/cadastro"];
const LOGIN_ADMIN = "/admin/login";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Não coloque código entre createServerClient e getClaims:
  // é aqui que a sessão é validada e renovada.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const logado = Boolean(claims);
  // O papel de administrador fica no app_metadata, que só o banco consegue alterar.
  const admin = (claims?.app_metadata as { role?: string } | undefined)?.role === "admin";

  const { pathname } = request.nextUrl;
  const corresponde = (rotas: string[]) =>
    rotas.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const ir = (destino: string) => {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    const redirecionar = NextResponse.redirect(url);
    // Leva junto os cookies da sessão renovada, senão a pessoa cai deslogada.
    response.cookies.getAll().forEach((c) => redirecionar.cookies.set(c));
    return redirecionar;
  };

  // Painel do administrador
  if (pathname === LOGIN_ADMIN) {
    if (admin) return ir("/admin");
  } else if (corresponde(["/admin"])) {
    if (!logado) return ir(LOGIN_ADMIN);
    if (!admin) return ir("/painel");
  }

  if (!logado && corresponde(ROTAS_PROTEGIDAS)) return ir("/login");
  // O administrador não tem estúdio: o lugar dele é o /admin.
  if (admin && corresponde(ROTAS_PROTEGIDAS)) return ir("/admin");
  if (logado && corresponde(ROTAS_DE_ENTRADA)) return ir(admin ? "/admin" : "/painel");

  return response;
}
