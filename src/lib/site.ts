/** Endereço público do site, sem barra no fim. Vazio só no computador de desenvolvimento sem a variável. */
export function enderecoDoSite(): string {
  const naVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.NEXT_PUBLIC_SITE_URL || (naVercel ? `https://${naVercel}` : "")).replace(/\/$/, "");
}
