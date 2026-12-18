import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Diz se as claims do token são de administrador (app_metadata só o banco altera). */
export function ehAdmin(claims: { app_metadata?: unknown } | null | undefined) {
  return (claims?.app_metadata as { role?: string } | undefined)?.role === "admin";
}

/**
 * Sessão do administrador. Quem não é admin volta para o login do admin.
 * O banco confere de novo em cada função admin_*, então isto é só a porta da frente.
 */
export const admin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!ehAdmin(data?.claims)) redirect("/admin/login");
  return { supabase, email: String(data!.claims.email ?? "") };
});
