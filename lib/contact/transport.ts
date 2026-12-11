import { appendFile } from 'node:fs/promises';
import nodemailer from 'nodemailer';
import type { Locale } from '@/lib/i18n';
import type { ContactConfig } from './config';
import type { ContactInput } from './schema';

/** Tempo máximo para conectar e enviar (spec: falha se o SMTP não responder em 10 s). */
export const SMTP_TIMEOUT_MS = 10_000;
export const SUBJECT_PREFIX = '[Portfólio]';

const LANGUAGE_NAME: Record<Locale, string> = { 'pt-BR': 'Português (pt-BR)', en: 'Inglês (en)' };

export interface ContactEmail {
  from: string;
  to: string;
  replyTo: { name: string; address: string };
  subject: string;
  text: string;
  html: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Remove quebras de linha de valores que vão para cabeçalhos (defesa extra além da validação). */
const singleLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

export function formatSentAt(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

/**
 * Monta o email: `From` é o remetente autorizado no SMTP, o visitante vai em `Reply-To`
 * (evita falha de DMARC) e todo texto do usuário é escapado no HTML.
 */
export function composeContactEmail(
  input: ContactInput,
  meta: { lang: Locale; sentAt: Date; from: string; to: string },
): ContactEmail {
  const subject = singleLine(input.subject) || 'Nova mensagem';
  const name = singleLine(input.name);
  const when = `${formatSentAt(meta.sentAt)} (America/Sao_Paulo)`;
  const rows: [string, string][] = [
    ['Nome', name],
    ['Email', input.email],
    ['Assunto', input.subject || '(sem assunto)'],
    ['Idioma da página', LANGUAGE_NAME[meta.lang]],
    ['Enviado em', when],
  ];

  const text = [...rows.map(([k, v]) => `${k}: ${v}`), '', 'Mensagem:', input.message].join('\n');
  const html = [
    '<table cellpadding="4" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">',
    ...rows.map(([k, v]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`),
    '</table>',
    `<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(input.message)}</p>`,
  ].join('');

  return {
    from: meta.from,
    to: meta.to,
    replyTo: { name, address: singleLine(input.email) },
    subject: `${SUBJECT_PREFIX} ${subject}`,
    text,
    html,
  };
}

function createTransport(config: ContactConfig) {
  if (config.transport === 'json') return nodemailer.createTransport({ jsonTransport: true });
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: SMTP_TIMEOUT_MS,
    greetingTimeout: SMTP_TIMEOUT_MS,
    socketTimeout: SMTP_TIMEOUT_MS,
  });
}

export class ContactDeliveryError extends Error {
  constructor(
    readonly type: 'timeout' | 'smtp',
    readonly code: string | undefined,
  ) {
    super(`contact delivery failed: ${type}${code ? ` (${code})` : ''}`);
  }
}

/** Envia uma única vez (sem filas). Rejeita com `ContactDeliveryError` em erro ou após 10 s. */
export async function deliverContactEmail(config: ContactConfig, email: ContactEmail): Promise<{ messageId: string; message?: string }> {
  const transport = createTransport(config);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ContactDeliveryError('timeout', 'ETIMEDOUT')), SMTP_TIMEOUT_MS);
  });
  try {
    const info = (await Promise.race([transport.sendMail(email), timeout])) as { messageId: string; message?: unknown };
    const message = typeof info.message === 'string' ? info.message : undefined;
    if (config.outbox && message) await appendFile(config.outbox, `${message}\n`);
    return { messageId: info.messageId, message };
  } catch (error) {
    if (error instanceof ContactDeliveryError) throw error;
    const code = (error as { code?: unknown; responseCode?: unknown }).responseCode ?? (error as { code?: unknown }).code;
    throw new ContactDeliveryError('smtp', code === undefined ? undefined : String(code));
  } finally {
    clearTimeout(timer);
    transport.close();
  }
}
