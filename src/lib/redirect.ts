/** Dominio canónico de la web (igual que `site` en astro.config.mjs). */
export const CANONICAL_HOST = 'juliangg.dev';

/** Direcciones que deben llevar al dominio canónico. Las vistas previas (`<hash>.juliangg-portfolio.pages.dev`) no. */
const ALIASES = new Set(['www.juliangg.dev', 'juliangg-portfolio.pages.dev']);

/** Si la URL es de un alias, devuelve la misma ruta en el dominio canónico; si no, `null`. */
export function canonicalRedirect(url: string): string | null {
  const u = new URL(url);
  if (!ALIASES.has(u.hostname)) return null;
  return `https://${CANONICAL_HOST}${u.pathname}${u.search}`;
}
