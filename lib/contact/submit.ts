import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import type { ContactConfig } from './config';
import type { RateLimiter } from './rate-limit';
import { readContactInput, validateContact, type ContactErrorMessages } from './schema';
import type { ContactState } from './state';
import { verifyToken } from './token';
import { ContactDeliveryError, composeContactEmail, type ContactEmail } from './transport';

export const HONEYPOT_FIELD = 'website';
export const TOKEN_FIELD = 'token';

export interface ContactDeps {
  config: ContactConfig | null;
  rateLimiter: RateLimiter;
  deliver: (config: ContactConfig, email: ContactEmail) => Promise<unknown>;
  messages: (lang: Locale) => ContactErrorMessages;
  /** Origem (IP) da requisição, para o limite por hora. */
  origin: string;
  now?: () => Date;
  /** Log estruturado; nunca recebe dados do formulário. */
  log?: (entry: { event: 'contact_delivery_failed'; type: string; code: string | undefined; at: string }) => void;
}

/**
 * Regras do envio, independentes do Next (testáveis): configuração → honeypot → token/tempo →
 * validação → limite por origem → envio. Descartes anti-spam respondem como sucesso aparente.
 */
export async function handleContactSubmission(data: FormData, deps: ContactDeps): Promise<ContactState> {
  const now = deps.now?.() ?? new Date();
  const id = now.getTime();
  const rawLang = data.get('lang');
  const lang: Locale = typeof rawLang === 'string' && isLocale(rawLang) ? rawLang : defaultLocale;
  const { config } = deps;

  if (!config) return { status: 'unavailable', id };

  const honeypot = data.get(HONEYPOT_FIELD);
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return { status: 'success', id };

  if (verifyToken(data.get(TOKEN_FIELD), config.secret, now.getTime()) !== 'ok') return { status: 'success', id };

  const values = readContactInput(data);
  const validation = validateContact(values, deps.messages(lang));
  if (!validation.ok) return { status: 'invalid', errors: validation.errors, values, id };

  if (!deps.rateLimiter.hit(deps.origin, now.getTime())) return { status: 'rate-limited', values, id };

  try {
    await deps.deliver(config, composeContactEmail(validation.data, { lang, sentAt: now, from: config.from, to: config.to }));
    return { status: 'success', id };
  } catch (error) {
    const failure = error instanceof ContactDeliveryError ? error : new ContactDeliveryError('smtp', undefined);
    (deps.log ?? ((entry) => console.error(JSON.stringify(entry))))({
      event: 'contact_delivery_failed',
      type: failure.type,
      code: failure.code,
      at: now.toISOString(),
    });
    return { status: 'error', values, id };
  }
}
