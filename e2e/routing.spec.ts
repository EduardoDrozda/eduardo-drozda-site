import { expect, test } from '@playwright/test';

test.describe('URLs por idioma', () => {
  test('/ serve pt-BR sem redirect, mesmo com Accept-Language en-US', async ({ request }) => {
    const res = await request.get('/', { headers: { 'Accept-Language': 'en-US,en;q=0.9' }, maxRedirects: 0 });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<html lang="pt-BR"');
  });

  test('/en serve inglês', async ({ request }) => {
    const res = await request.get('/en', { maxRedirects: 0 });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<html lang="en"');
  });

  test('/pt-BR redireciona 308 para a versão sem prefixo', async ({ request }) => {
    const res = await request.get('/pt-BR', { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/$/);
  });

  test('troca de idioma aponta para a mesma página', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /English/ })).toHaveAttribute('href', '/en');
    await page.goto('/en');
    await expect(page.getByRole('link', { name: /Português/ })).toHaveAttribute('href', '/');
  });
});

test.describe('404 real', () => {
  for (const path of ['/nao-existe-xyz', '/fr', '/en/nope']) {
    test(`${path} responde 404 com link para a home`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const home = path.startsWith('/en') ? '/en' : '/';
      await expect(page.locator(`main a[href="${home}"]`)).toBeVisible();
    });
  }
});

test.describe('arquivos públicos', () => {
  test('favicon e imagens legadas continuam no mesmo caminho', async ({ request }) => {
    expect((await request.get('/favicon.ico')).status()).toBe(200);
    expect((await request.get('/images/me.jpeg')).status()).toBe(200);
  });

  test('novos PDFs de currículo', async ({ request }) => {
    for (const f of ['/files/Eduardo_Drozda_PT_BR.pdf', '/files/Eduardo_Drozda_EN.pdf']) {
      const res = await request.get(f);
      expect(res.status(), f).toBe(200);
      expect(res.headers()['content-type']).toContain('application/pdf');
    }
  });

  test('links antigos de PDF redirecionam 308 para o PDF novo do mesmo idioma', async ({ request }) => {
    const cases = [
      ['/files/Curriculo%20Eduardo%20Fullstack%20-%20PT.pdf', '/files/Eduardo_Drozda_PT_BR.pdf'],
      ['/files/Curriculo%20Eduardo%20Drozda%20International%20-%20En.pdf', '/files/Eduardo_Drozda_EN.pdf'],
    ];
    for (const [from, to] of cases) {
      const res = await request.get(from!, { maxRedirects: 0 });
      expect(res.status(), from).toBe(308);
      expect(res.headers().location).toBe(to);
    }
  });

  test('trocar o idioma muda a página e fica no topo (sem rolar até o contato)', async ({ page }) => {
    for (const [from, target, url, lang] of [
      ['/', 'en', '/en', 'en'],
      ['/en', 'pt-BR', '/', 'pt-BR'],
    ] as const) {
      await page.goto(from);
      await page.waitForLoadState('networkidle');
      await page.locator(`header a[hreflang="${target}"]`).first().click();
      await expect(page).toHaveURL(new RegExp(`${url === '/' ? '/$' : '/en$'}`));
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await page.waitForTimeout(800);
      expect(await page.evaluate(() => scrollY)).toBeLessThan(50);
    }
  });
});
