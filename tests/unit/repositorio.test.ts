import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EMAIL_PERSONAL, MARCA_CONFIDENCIAL } from '../confidencial';

// El repositorio es público: ningún archivo de texto puede llevar datos confidenciales.
const archivos = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && !f.startsWith('public/demos/') && !/\.(png|jpe?g|webp|ico|pdf|woff2?)$/.test(f));

describe('repositorio público', () => {
  it('ningún archivo nombra la marca confidencial de la Bowling App', () => {
    const con = archivos.filter((f) => MARCA_CONFIDENCIAL.test(readFileSync(f, 'utf8')));
    expect(con).toEqual([]);
  });

  it('ningún archivo lleva el email personal de Julian', () => {
    const con = archivos.filter((f) => EMAIL_PERSONAL.test(readFileSync(f, 'utf8')));
    expect(con).toEqual([]);
  });
});
