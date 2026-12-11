import path from 'node:path';

/** Configuração de contato usada só nos testes e2e (nenhum email sai: transporte `json`). */
export const CONTACT_DIST_DIR = '.next-contact';
export const CONTACT_OUTBOX = path.resolve('test-results/contact-outbox.jsonl');

export const CONTACT_ENV = {
  NEXT_DIST_DIR: CONTACT_DIST_DIR,
  SMTP_HOST: 'smtp.e2e.invalid',
  SMTP_USER: 'e2e',
  SMTP_PASS: 'e2e',
  CONTACT_FROM: 'Portfólio <site@e2e.invalid>',
  CONTACT_TO: 'destino@e2e.invalid',
  CONTACT_SECRET: 'segredo-somente-para-testes-e2e-0001',
};
