import { defineConfig, devices } from '@playwright/test';
import { CONTACT_ENV, CONTACT_OUTBOX } from './e2e-contact/env.mjs';

/**
 * E2E do formulário de contato sobre o build `.next-contact` (gerado por `scripts/build-contact-e2e.mjs`):
 * - porta 3102: transporte `json` (a mensagem montada vai para CONTACT_OUTBOX, nada é enviado);
 * - porta 3103: SMTP apontando para uma porta fechada, para simular falha real de entrega.
 */
export const JSON_PORT = 3102;
export const FAILING_PORT = 3103;

export default defineConfig({
  testDir: './e2e-contact',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${JSON_PORT}`, trace: 'retain-on-failure', ...devices['Desktop Chrome'] },
  webServer: [
    {
      command: `npm run start -- --port ${JSON_PORT}`,
      url: `http://localhost:${JSON_PORT}/en`,
      env: { ...CONTACT_ENV, CONTACT_TRANSPORT: 'json', CONTACT_OUTBOX },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run start -- --port ${FAILING_PORT}`,
      url: `http://localhost:${FAILING_PORT}/en`,
      env: { ...CONTACT_ENV, SMTP_HOST: '127.0.0.1', SMTP_PORT: '9' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
