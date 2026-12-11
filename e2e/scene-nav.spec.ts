import { expect, test, type Page } from '@playwright/test';

test.describe('cena retrowave', () => {
  test('HTML sem ids duplicados e cena escondida de leitores de tela', async ({ request, page }) => {
    const html = await (await request.get('/')).text();
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
    await page.goto('/');
    await expect(page.locator('.rw-scene').first()).toHaveAttribute('aria-hidden', 'true');
  });

  test('anima com movimento permitido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const names = await page.$$eval('.rw-kind-hero .rw-grid-line, .rw-kind-hero .rw-stripe', (els) =>
      [...new Set(els.map((el) => getComputedStyle(el).animationName))],
    );
    expect(names.sort()).toEqual(['rw-grid', 'rw-stripe']);
  });

  test('prefers-reduced-motion deixa todas as animações em none', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const animated = await page.$$eval('.rw-anim', (els) => els.filter((el) => getComputedStyle(el).animationName !== 'none').length);
    expect(animated).toBe(0);
  });

  test('pausa a cena do hero fora da viewport', async ({ page }) => {
    await page.goto('/');
    const scene = page.locator('.rw-kind-hero');
    await expect(scene).toHaveAttribute('data-paused', 'false');
    await page.locator('#stack').scrollIntoViewIfNeeded();
    await expect(scene).toHaveAttribute('data-paused', 'true');
  });

  test('LCP é texto do hero e a cena não causa layout shift', async ({ page }) => {
    await page.goto('/');
    const result = await page.evaluate(
      () =>
        new Promise<{ lcp: string; cls: number }>((resolve) => {
          let lcp = '';
          let cls = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as PerformanceEntry[] & { element?: Element }[]) {
              const el = (e as unknown as { element?: Element }).element;
              lcp = el ? `${el.tagName}#${el.id}.${el.className}` : '';
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) cls += (e as unknown as { value: number }).value;
          }).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve({ lcp, cls }), 1500);
        }),
    );
    expect(result.lcp).toMatch(/^(SPAN.*chrome-text|P|H1)/);
    expect(result.cls).toBeLessThan(0.01);
  });
});

test.describe('navegação', () => {
  test('skip link é o primeiro foco e leva ao conteúdo', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('#conteudo')).toBeFocused();
  });

  test('links de seção a partir de uma subpágina levam à home com âncora', async ({ page }) => {
    await page.goto('/projetos/intraact');
    await page.getByRole('navigation', { name: 'Navegação principal' }).first().getByRole('link', { name: 'Stack' }).click();
    await expect(page).toHaveURL(/\/#stack$/);
  });

  test('scroll spy: nada ativo no hero; só Experiência na seção dela', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Navegação principal' }).first();
    await expect(nav.locator('[aria-current="location"]')).toHaveCount(0);
    await page.locator('#experiencia').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await expect(nav.locator('[aria-current="location"]')).toHaveText('Experiência');
    await expect(nav.locator('[aria-current="location"]')).toHaveCount(1);
  });

  test('âncora #projetos deixa o título visível abaixo da barra', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#projetos');
    const header = await page.locator('header.fixed > div').boundingBox();
    const title = await page.locator('#projetos-title').boundingBox();
    expect(title!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  });

  test.describe('menu mobile', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('abre, prende o foco, fecha com Escape e devolve o foco', async ({ page }) => {
      await page.goto('/');
      // Com o menu aberto o fundo fica oculto da árvore de acessibilidade (inclusive o botão).
      const trigger = page.getByRole('button', { name: 'Abrir menu', includeHidden: true });
      const box = await trigger.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const focusedInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
      expect(focusedInside).toBe(true);
      const close = dialog.getByRole('button', { name: 'Fechar menu' });
      expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('link do menu fecha e leva à seção', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Abrir menu' }).click();
      await page.getByRole('dialog').getByRole('link', { name: /PROJETOS/i }).first().click();
      await expect(page.getByRole('dialog')).toBeHidden();
      await expect(page).toHaveURL(/#projetos$/);
    });
  });
});

test.describe('fade das seções', () => {
  const opacity = (page: Page) =>
    page.evaluate(() => Number(getComputedStyle(document.querySelector('#stack header')!).opacity));
  const scrollStackTo = (page: Page, fractionOfViewport: number) =>
    page.evaluate((f) => {
      const h = document.querySelector('#stack header')!;
      scrollTo({ top: h.getBoundingClientRect().top + scrollY - innerHeight * f, behavior: 'instant' });
    }, fractionOfViewport);

  test('abaixo da dobra fica pronto para o fade e aparece por inteiro ao entrar na seção', async ({ page }) => {
    await page.goto('/');
    expect(await opacity(page)).toBe(0);
    await scrollStackTo(page, 0.95); // ainda na borda de baixo: não dispara
    await page.waitForTimeout(300);
    expect(await opacity(page)).toBe(0);
    await scrollStackTo(page, 0.6); // entrou na seção
    await expect.poll(() => opacity(page), { timeout: 3000 }).toBe(1);
  });

  test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('todo o conteúdo fica visível', async ({ page }) => {
      await page.goto('/');
      const hidden = await page.locator('.reveal').evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
      expect(hidden).toBe(0);
    });
  });

  test('desligado com prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await opacity(page)).toBe(1);
  });

  test('em tela muito alta (renderizadores de busca) nada fica escondido e o hero é limitado', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 20000 });
    await page.goto('/');
    const r = await page.evaluate(() => ({
      hero: document.querySelector('section[aria-labelledby="hero-title"]')!.getBoundingClientRect().height,
      hidden: [...document.querySelectorAll('.reveal')].filter(
        (e) => e.getBoundingClientRect().top < innerHeight * 0.88 && Number(getComputedStyle(e).opacity) < 1,
      ).length,
    }));
    expect(r.hero).toBeLessThanOrEqual(1400);
    expect(r.hidden).toBe(0);
  });

  test('depois de trocar de idioma as seções novas também aparecem', async ({ page }) => {
    await page.goto('/');
    await scrollStackTo(page, 0.6);
    await page.locator('header a[hreflang="en"]').first().click();
    await expect(page).toHaveURL(/\/en$/);
    await expect.poll(() => opacity(page), { timeout: 3000 }).toBe(1);
  });
});
