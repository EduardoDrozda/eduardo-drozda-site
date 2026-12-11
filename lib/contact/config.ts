/**
 * Configuração do envio de contato, lida só no servidor.
 * Sem qualquer variável obrigatória, o formulário fica indisponível (nunca inseguro).
 */
export interface ContactConfig {
  transport: 'smtp' | 'json';
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
  secret: string;
  /** Só no modo `json` (testes): arquivo JSONL onde cada mensagem montada é anexada. */
  outbox?: string;
}

export const DEFAULT_CONTACT_TO = 'eduardodrozda@outlook.com';
export const REQUIRED_CONTACT_ENV = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_FROM', 'CONTACT_SECRET'] as const;
/** Tamanho mínimo do segredo HMAC; abaixo disso a configuração é considerada ausente. */
export const MIN_SECRET_LENGTH = 16;

type Env = Record<string, string | undefined>;

export function readContactConfig(env: Env = process.env): ContactConfig | null {
  const value = (key: string) => env[key]?.trim() ?? '';
  if (REQUIRED_CONTACT_ENV.some((key) => !value(key))) return null;
  if (value('CONTACT_SECRET').length < MIN_SECRET_LENGTH) return null;

  const port = Number(value('SMTP_PORT') || 587);
  if (!Number.isInteger(port) || port <= 0) return null;
  const secureEnv = value('SMTP_SECURE').toLowerCase();
  const transport = value('CONTACT_TRANSPORT') === 'json' ? 'json' : 'smtp';

  return {
    transport,
    host: value('SMTP_HOST'),
    port,
    secure: secureEnv ? secureEnv === 'true' : port === 465,
    user: value('SMTP_USER'),
    pass: value('SMTP_PASS'),
    from: value('CONTACT_FROM'),
    to: value('CONTACT_TO') || DEFAULT_CONTACT_TO,
    secret: value('CONTACT_SECRET'),
    ...(transport === 'json' && value('CONTACT_OUTBOX') ? { outbox: value('CONTACT_OUTBOX') } : {}),
  };
}

export const isContactEnabled = (env: Env = process.env) => readContactConfig(env) !== null;
