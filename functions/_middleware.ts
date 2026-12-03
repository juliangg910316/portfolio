// Cloudflare Pages Function: redirige www y la dirección de Pages al dominio propio (301). La lógica está en src/lib/redirect.ts.
import { canonicalRedirect } from '../src/lib/redirect';

export const onRequest = (context: { request: Request; next: () => Promise<Response> }) => {
  const target = canonicalRedirect(context.request.url);
  return target ? Response.redirect(target, 301) : context.next();
};
