import { createHmac, timingSafeEqual } from 'node:crypto';

/** Tempo mínimo entre a renderização do formulário e o envio. */
export const MIN_FILL_MS = 3000;

const sign = (secret: string, payload: string) => createHmac('sha256', secret).update(`contact:${payload}`).digest('base64url');

/** Token `renderedAt.assinatura` (HMAC-SHA256) emitido pelo servidor. */
export function issueToken(secret: string, now: number = Date.now()): string {
  const renderedAt = String(now);
  return `${renderedAt}.${sign(secret, renderedAt)}`;
}

export type TokenCheck = 'ok' | 'invalid' | 'too-fast';

export function verifyToken(token: unknown, secret: string, now: number = Date.now()): TokenCheck {
  if (typeof token !== 'string') return 'invalid';
  const [renderedAt, signature, ...rest] = token.split('.');
  if (!renderedAt || !signature || rest.length || !/^\d{13}$/.test(renderedAt)) return 'invalid';
  const expected = Buffer.from(sign(secret, renderedAt));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return 'invalid';
  const age = now - Number(renderedAt);
  if (age < 0) return 'invalid';
  return age < MIN_FILL_MS ? 'too-fast' : 'ok';
}
