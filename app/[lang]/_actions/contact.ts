'use server';

import { headers } from 'next/headers';
import { getUi } from '@/content';
import { readContactConfig } from '@/lib/contact/config';
import { MemoryRateLimiter } from '@/lib/contact/rate-limit';
import type { ContactState } from '@/lib/contact/state';
import { handleContactSubmission } from '@/lib/contact/submit';
import { issueToken } from '@/lib/contact/token';
import { deliverContactEmail } from '@/lib/contact/transport';

/** Um limitador por instância do servidor (melhor esforço em serverless; ver design D4). */
const rateLimiter = new MemoryRateLimiter();

async function origin(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
}

/** Server Action do formulário de contato (funciona também sem JavaScript, via `permalink`). */
export async function sendContact(_prev: ContactState, data: FormData): Promise<ContactState> {
  return handleContactSubmission(data, {
    config: readContactConfig(),
    rateLimiter,
    deliver: deliverContactEmail,
    messages: (lang) => getUi(lang).sections.contact.form.errors,
    origin: await origin(),
  });
}

/** Emite um token `renderedAt` novo quando o visitante começa a preencher (a home é estática). */
export async function refreshContactToken(): Promise<string | null> {
  const config = readContactConfig();
  return config ? issueToken(config.secret) : null;
}
