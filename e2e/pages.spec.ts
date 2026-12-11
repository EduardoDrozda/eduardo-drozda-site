import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

test.describe('páginas de projeto', () => {
  for (const path of ['/projetos/scalare-orbit', '/projetos/sr-maromba', '/en/projects/intraact', '/en/projects/jaque-rosa']) {
    test(`${path} responde 200`, async ({ request }) => {
      expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(200);
    });
  }

  test('slug inexistente responde 404', async ({ request }) => {
    expect((await request.get('/projetos/nao-existe')).status()).toBe(404);
    expect((await request.get('/en/projects/nao-existe')).status()).toBe(404);
  });

  test('/en/projetos/<slug> redireciona 308 para /en/projects/<slug>', async ({ request }) => {
    const res = await request.get('/en/projetos/intraact', { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/en\/projects\/intraact$/);
  });

  test('troca de idioma usa o segmento localizado', async ({ page }) => {
    await page.goto('/projetos/intraact');
    await expect(page.getByRole('link', { name: /English/ }).first()).toHaveAttribute('href', '/en/projects/intraact');
  });
});

test.describe('currículo', () => {
  test('/cv tem as 6 experiências completas, datas em <time> e FAQ', async ({ page }) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eduardo Drozda');
    const items = page.locator('#cv-experience ~ ol > li, section[aria-labelledby="cv-experience"] ol > li');
    await expect(items).toHaveCount(6);
    for (let i = 0; i < 6; i++) await expect(items.nth(i).locator('ul li').first()).toBeVisible();
    await expect(page.locator('time[datetime="2024-07"]').first()).toBeVisible();
    await expect(page.getByText('Perguntas frequentes')).toBeVisible();
    await expect(page.getByText(/UniPDS/).first()).toBeVisible();
    expect(await page.content()).not.toMatch(/99985/);
  });

  test('impressão: sem navegação/cena; PDF gerado com o conteúdo', async ({ page }, testInfo) => {
    await page.goto('/cv');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('header.fixed')).toBeHidden();
    await expect(page.locator('footer')).toBeHidden();
    await expect(page.locator('.no-print').first()).toBeHidden();
    await expect(page.locator('section[aria-labelledby="cv-experience"]')).toBeVisible();
    const out = testInfo.outputPath('cv.pdf');
    await page.pdf({ path: out, format: 'A4' });
    const text = execFileSync('pdftotext', [out, '-']).toString();
    expect(text).toMatch(/experiência profissional/i);
    expect(text).toMatch(/perguntas frequentes/i);
    expect(text).not.toContain('Abrir menu');
    expect(text).not.toContain('Voltar ao topo');
  });
});

test.describe('downloads de currículo por idioma', () => {
  test('em / baixa o PDF em português; em /en o PDF em inglês', async ({ page }) => {
    await page.goto('/');
    const [pt] = await Promise.all([page.waitForEvent('download'), page.locator('section[aria-labelledby="hero-title"]').getByRole('link', { name: /Baixar CV/ }).click()]);
    expect(pt.suggestedFilename()).toBe('Eduardo_Drozda_PT_BR.pdf');
    await page.goto('/en');
    const [en] = await Promise.all([page.waitForEvent('download'), page.locator('section[aria-labelledby="hero-title"]').getByRole('link', { name: /Download CV/ }).click()]);
    expect(en.suggestedFilename()).toBe('Eduardo_Drozda_EN.pdf');
  });

  test('todos os CTAs de CV apontam para o PDF do idioma', async ({ page }) => {
    for (const [path, pdf] of [
      ['/', '/files/Eduardo_Drozda_PT_BR.pdf'],
      ['/en', '/files/Eduardo_Drozda_EN.pdf'],
      ['/en/cv', '/files/Eduardo_Drozda_EN.pdf'],
    ] as const) {
      await page.goto(path);
      const hrefs = await page.locator('a[download]').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      expect(hrefs.length, path).toBeGreaterThanOrEqual(2);
      expect(new Set(hrefs), path).toEqual(new Set([pdf]));
    }
  });

  test('"Ver currículo completo" leva a /cv e /en/cv', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Ver currículo completo/ }).click();
    await expect(page).toHaveURL(/\/cv$/);
    await page.goto('/en');
    await page.getByRole('link', { name: /View full résumé/ }).click();
    await expect(page).toHaveURL(/\/en\/cv$/);
  });
});
