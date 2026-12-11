import { readFileSync, rmSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { CONTACT_OUTBOX } from './env.mjs';

const FAILING = 'http://localhost:3103';
const outbox = () => {
  try {
    return readFileSync(CONTACT_OUTBOX, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  } catch {
    return [];
  }
};

let ip = 0;
test.beforeAll(() => rmSync(CONTACT_OUTBOX, { force: true }));
// Cada teste usa uma origem diferente para não esbarrar no limite de 5 envios/hora.
test.beforeEach(async ({ page }) => {
  ip += 1;
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': `203.0.113.${ip}` });
});

async function fill(page: Page, data: { name?: string; email?: string; subject?: string; message?: string } = {}) {
  const form = page.locator('#contact-form form');
  await form.getByLabel('Nome').click();
  await form.getByLabel('Nome').fill(data.name ?? 'Ana Souza');
  await form.getByLabel('Email').fill(data.email ?? 'ana@empresa.com');
  await form.getByLabel(/Assunto/).fill(data.subject ?? 'Projeto com IA');
  await form.getByLabel('Mensagem').fill(data.message ?? 'Olá, Eduardo! Quero conversar sobre um projeto.');
  return form;
}

test('envio válido com JavaScript: sucesso anunciado e mensagem montada para o destinatário', async ({ page }) => {
  await page.goto('/');
  const form = await fill(page);
  await page.waitForTimeout(3100); // regra anti-robô: pelo menos 3 s após começar a preencher
  await form.getByRole('button', { name: /Enviar mensagem/ }).click();

  const status = form.getByRole('status');
  await expect(status).toContainText('Mensagem enviada!');
  await expect(status).toBeFocused();
  await expect(form.getByLabel('Mensagem')).toHaveValue('');

  const [msg] = outbox().slice(-1);
  expect(msg.to).toEqual([{ address: 'destino@e2e.invalid', name: '' }]);
  expect(msg.replyTo).toEqual([{ address: 'ana@empresa.com', name: 'Ana Souza' }]);
  expect(msg.subject).toBe('[Portfólio] Projeto com IA');
  expect(msg.text).toContain('Idioma da página: Português (pt-BR)');
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o formulário comum também conclui com sucesso', async ({ page }) => {
    const before = outbox().length;
    await page.goto('/en');
    const form = page.locator('#contact-form form');
    await form.getByLabel('Name').fill('John Doe');
    await form.getByLabel('Email').fill('john@company.com');
    await form.getByLabel('Message').fill('Hi Eduardo, I would like to talk about a role.');
    await form.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('#contact-form').getByRole('status')).toContainText('Message sent!');
    expect(outbox().length).toBe(before + 1);
    expect(outbox().at(-1).text).toContain('Idioma da página: Inglês (en)');
  });
});

test('email inválido bloqueia o envio no cliente', async ({ page }) => {
  const before = outbox().length;
  await page.goto('/');
  const form = await fill(page, { email: 'ana@' });
  await form.getByRole('button', { name: /Enviar mensagem/ }).click();
  const email = form.getByLabel('Email');
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription(/email válido/);
  await expect(email).toBeFocused();
  await page.waitForTimeout(500);
  expect(outbox().length).toBe(before);
});

test('falha do SMTP mostra erro com o email alternativo e mantém o texto', async ({ page }) => {
  await page.goto(`${FAILING}/en`);
  const form = page.locator('#contact-form form');
  await form.getByLabel('Name').click();
  await form.getByLabel('Name').fill('John Doe');
  await form.getByLabel('Email').fill('john@company.com');
  await form.getByLabel('Message').fill('This message must survive the failure.');
  await page.waitForTimeout(3100);
  await form.getByRole('button', { name: /Send message/ }).click();

  const status = form.getByRole('status');
  await expect(status).toContainText("Couldn't send right now.", { timeout: 15_000 });
  await expect(status.getByRole('link', { name: 'eduardodrozda@outlook.com' })).toHaveAttribute('href', 'mailto:eduardodrozda@outlook.com');
  await expect(form.getByLabel('Message')).toHaveValue('This message must survive the failure.');
  await expect(form.getByLabel('Name')).toHaveValue('John Doe');
});
