import { describe, expect, it, vi } from 'vitest';
import { getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import { isContactEnabled, readContactConfig, REQUIRED_CONTACT_ENV, type ContactConfig } from './config';
import { MemoryRateLimiter } from './rate-limit';
import { handleContactSubmission, type ContactDeps } from './submit';
import { issueToken, MIN_FILL_MS, verifyToken } from './token';
import { composeContactEmail, deliverContactEmail } from './transport';

const SECRET = 'segredo-de-teste-com-32-caracteres!';
const ENV = {
  SMTP_HOST: 'smtp.exemplo.com',
  SMTP_USER: 'usuario',
  SMTP_PASS: 'senha',
  CONTACT_FROM: 'Portfólio <site@exemplo.com>',
  CONTACT_SECRET: SECRET,
};

describe('isContactEnabled', () => {
  it('verdadeiro com todas as variáveis obrigatórias', () => {
    expect(isContactEnabled(ENV)).toBe(true);
    expect(readContactConfig(ENV)).toMatchObject({ port: 587, secure: false, to: 'eduardodrozda@outlook.com', transport: 'smtp' });
    expect(readContactConfig({ ...ENV, SMTP_PORT: '465' })).toMatchObject({ port: 465, secure: true });
  });

  for (const key of REQUIRED_CONTACT_ENV) {
    it(`falso sem ${key}`, () => {
      expect(isContactEnabled({ ...ENV, [key]: '' })).toBe(false);
      const rest: Record<string, string> = { ...ENV };
      delete rest[key];
      expect(isContactEnabled(rest)).toBe(false);
    });
  }

  it('falso com segredo curto demais ou porta inválida', () => {
    expect(isContactEnabled({ ...ENV, CONTACT_SECRET: 'curto' })).toBe(false);
    expect(isContactEnabled({ ...ENV, SMTP_PORT: 'abc' })).toBe(false);
  });
});

describe('token renderedAt', () => {
  const t0 = 1_800_000_000_000;
  it('válido depois de 3 s; rápido demais antes disso', () => {
    const token = issueToken(SECRET, t0);
    expect(verifyToken(token, SECRET, t0 + MIN_FILL_MS)).toBe('ok');
    expect(verifyToken(token, SECRET, t0 + 1500)).toBe('too-fast');
  });

  it('adulterado, de outro segredo ou malformado é inválido', () => {
    const token = issueToken(SECRET, t0);
    const [ts, sig] = token.split('.');
    expect(verifyToken(`${Number(ts) - 60_000}.${sig}`, SECRET, t0 + 10_000)).toBe('invalid');
    expect(verifyToken(token, 'outro-segredo-qualquer-123456', t0 + 10_000)).toBe('invalid');
    for (const bad of [null, '', 'abc', `${ts}.`, `${ts}.${sig}.x`]) expect(verifyToken(bad, SECRET, t0 + 10_000)).toBe('invalid');
  });
});

describe('MemoryRateLimiter', () => {
  it('recusa o 6º envio na mesma hora e libera depois da janela', () => {
    const limiter = new MemoryRateLimiter();
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) expect(limiter.hit('1.2.3.4', t0 + i)).toBe(true);
    expect(limiter.hit('1.2.3.4', t0 + 10)).toBe(false);
    expect(limiter.hit('5.6.7.8', t0 + 10)).toBe(true);
    expect(limiter.hit('1.2.3.4', t0 + 60 * 60 * 1000 + 1)).toBe(true);
  });
});

const input = { name: 'Ana <b>Souza</b>', email: 'ana@empresa.com', subject: 'Vaga', message: 'Olá <script>alert(1)</script>\nSegunda linha' };

describe('montagem do email (modo json)', () => {
  it('Reply-To do visitante, prefixo [Portfólio], idioma, horário e conteúdo escapado', async () => {
    const config = { ...readContactConfig({ ...ENV, CONTACT_TRANSPORT: 'json' })! };
    const email = composeContactEmail(input, { lang: 'en', sentAt: new Date('2026-12-10T15:30:00Z'), from: config.from, to: config.to });
    const sent = await deliverContactEmail(config, email);
    const msg = JSON.parse(sent.message!);
    expect(msg.subject).toBe('[Portfólio] Vaga');
    expect(msg.to).toEqual([{ address: 'eduardodrozda@outlook.com', name: '' }]);
    expect(msg.replyTo).toEqual([{ address: 'ana@empresa.com', name: 'Ana <b>Souza</b>' }]);
    expect(msg.from).toEqual({ address: 'site@exemplo.com', name: 'Portfólio' });
    expect(msg.text).toContain('Idioma da página: Inglês (en)');
    expect(msg.text).toContain('Enviado em: 10/12/2026, 12:30 (America/Sao_Paulo)');
    expect(msg.html).toContain('Olá &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(msg.html).not.toContain('<script>');
    expect(msg.html).not.toContain('<b>Souza</b>');
  });

  it('SMTP inacessível rejeita com tipo e código, sem dados do formulário', async () => {
    const config = readContactConfig({ ...ENV, SMTP_HOST: '127.0.0.1', SMTP_PORT: '9' })!;
    const email = composeContactEmail(input, { lang: 'pt-BR', sentAt: new Date(), from: 'a@b.com', to: 'c@d.com' });
    await expect(deliverContactEmail(config, email)).rejects.toMatchObject({ type: 'smtp', code: expect.stringMatching(/^E[A-Z]+$/) });
  });

  it('assunto vazio vira "Nova mensagem"', () => {
    const email = composeContactEmail({ ...input, subject: '' }, { lang: 'pt-BR', sentAt: new Date(), from: 'a@b.com', to: 'c@d.com' });
    expect(email.subject).toBe('[Portfólio] Nova mensagem');
  });
});

describe('handleContactSubmission', () => {
  const t0 = 1_800_000_000_000;
  const config = readContactConfig(ENV) as ContactConfig;

  function form(patch: Record<string, string> = {}) {
    const data = new FormData();
    const fields = { lang: 'pt-BR', token: issueToken(SECRET, t0), website: '', ...input, ...patch };
    for (const [k, v] of Object.entries(fields)) data.set(k, v);
    return data;
  }

  function deps(patch: Partial<ContactDeps> = {}): ContactDeps & { deliver: ReturnType<typeof vi.fn>; log: ReturnType<typeof vi.fn> } {
    return {
      config,
      rateLimiter: new MemoryRateLimiter(),
      deliver: vi.fn().mockResolvedValue({ messageId: 'x' }),
      messages: (lang: Locale) => getUi(lang).sections.contact.form.errors,
      origin: '10.0.0.1',
      now: () => new Date(t0 + 5000),
      log: vi.fn(),
      ...patch,
    } as never;
  }

  it('envio válido chama o transporte uma vez e responde sucesso', async () => {
    const d = deps();
    expect((await handleContactSubmission(form(), d)).status).toBe('success');
    expect(d.deliver).toHaveBeenCalledTimes(1);
    expect(d.deliver.mock.calls[0]![1]).toMatchObject({ to: 'eduardodrozda@outlook.com', subject: '[Portfólio] Vaga' });
  });

  it('honeypot preenchido e envio rápido demais: sucesso aparente, sem transporte', async () => {
    const d = deps();
    expect((await handleContactSubmission(form({ website: 'https://spam.example' }), d)).status).toBe('success');
    expect((await handleContactSubmission(form(), { ...d, now: () => new Date(t0 + 1000) })).status).toBe('success');
    expect((await handleContactSubmission(form({ token: 'forjado.abc' }), d)).status).toBe('success');
    expect(d.deliver).not.toHaveBeenCalled();
  });

  it('validação burlada no cliente é barrada no servidor', async () => {
    const d = deps();
    const state = await handleContactSubmission(form({ message: 'curta' }), d);
    expect(state).toMatchObject({ status: 'invalid', errors: { message: 'Escreva uma mensagem entre 10 e 5000 caracteres.' } });
    expect(state.values?.message).toBe('curta');
    expect(d.deliver).not.toHaveBeenCalled();
  });

  it('6º envio da mesma origem na hora é recusado', async () => {
    const d = deps();
    for (let i = 0; i < 5; i++) expect((await handleContactSubmission(form(), d)).status).toBe('success');
    expect((await handleContactSubmission(form(), d)).status).toBe('rate-limited');
    expect(d.deliver).toHaveBeenCalledTimes(5);
  });

  it('sem configuração responde indisponível', async () => {
    const d = deps({ config: null });
    expect((await handleContactSubmission(form(), d)).status).toBe('unavailable');
    expect(d.deliver).not.toHaveBeenCalled();
  });

  it('falha do SMTP: erro com o texto preservado e log só com tipo, código e horário', async () => {
    const d = deps({ deliver: vi.fn().mockRejectedValue(Object.assign(new Error('550 rejected ana@empresa.com'), { responseCode: 550 })) });
    const state = await handleContactSubmission(form(), d);
    expect(state.status).toBe('error');
    expect(state.values).toEqual(input);
    expect(d.log).toHaveBeenCalledWith({ event: 'contact_delivery_failed', type: 'smtp', code: undefined, at: new Date(t0 + 5000).toISOString() });
    expect(JSON.stringify(d.log.mock.calls)).not.toMatch(/Ana|ana@empresa|Vaga|Olá/);
  });
});
