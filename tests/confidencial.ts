// Nombres que no pueden aparecer ni en la web ni en el repositorio (que es público).
// Van codificados en base64 para que este archivo no los publique en texto plano.
const decode = (b64: string) => Buffer.from(b64, 'base64').toString('utf8');

/** Nombre comercial real de la «Bowling App». */
export const MARCA_CONFIDENCIAL = new RegExp(decode('bGFuZXRhbGs='), 'i');

/** Email personal de Julian: solo puede estar en los PDF del CV (lo pone `npm run cv` desde `.env`). */
export const EMAIL_PERSONAL = new RegExp(decode('anVsaWFuZ2c5MTAzMTZAZ21haWw='), 'i');
