import { describe, expect, it } from 'vitest';
import { canonicalRedirect } from '../../src/lib/redirect';

// Dominio propio: www y la dirección de Cloudflare Pages llevan a https://juliangg.dev (misma ruta).
describe('canonicalRedirect', () => {
  it('www lleva al dominio sin www con la misma ruta y parámetros', () => {
    expect(canonicalRedirect('https://www.juliangg.dev/pt/proyectos/?v=1#x')).toBe('https://juliangg.dev/pt/proyectos/?v=1');
  });

  it('la dirección de Cloudflare Pages lleva al dominio propio', () => {
    expect(canonicalRedirect('https://juliangg-portfolio.pages.dev/cv/julian-gutierrez-es.pdf')).toBe(
      'https://juliangg.dev/cv/julian-gutierrez-es.pdf',
    );
  });

  it('el dominio propio no se redirige', () => {
    expect(canonicalRedirect('https://juliangg.dev/contacto/')).toBeNull();
  });

  it('las vistas previas de cada despliegue y el entorno local no se redirigen', () => {
    expect(canonicalRedirect('https://0723b810.juliangg-portfolio.pages.dev/')).toBeNull();
    expect(canonicalRedirect('http://localhost:4321/')).toBeNull();
    expect(canonicalRedirect('http://127.0.0.1:8788/')).toBeNull();
  });
});
