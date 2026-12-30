import { expect, test } from '@playwright/test';

test.describe('home sem JavaScript', () => {
  test('h1 em texto, resumo citável e um único h1', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const h1s = html.match(/<h1[\s>]/g) ?? [];
    expect(h1s).toHaveLength(1);
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]!.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    expect(h1).toBe('Eduardo Drozda');
    expect(html).toContain('Sou engenheiro de software sênior no Brasil, construo produtos full stack desde 2016 com Angular, React, Node.js e .NET. Meu foco é entregar eficiência e qualidade nos projetos em que atuo.');
    expect(html).not.toMatch(/Maringá|Paraná/);
    for (const id of ['sobre', 'ia', 'stack', 'projetos', 'experiencia', 'contato']) expect(html).toContain(`id="${id}"`);
  });
});

test.describe('seções', () => {
  test('foto VHS: pôster + texto alternativo; sem autoplay com reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const video = page.locator('#sobre video');
    await expect(video).toHaveAttribute('poster', /eduardo-vhs-poster\.webp/);
    await expect(video).toHaveAttribute('aria-label', /Retrato de Eduardo Drozda/);
    await video.scrollIntoViewIfNeeded();
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`3 cards de métrica com o mesmo tamanho em ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      const boxes = await page.locator('#sobre ul > li').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
      expect(boxes).toHaveLength(3);
      for (const b of boxes) {
        expect(Math.round(b.width)).toBe(Math.round(boxes[0]!.width));
        expect(Math.round(b.height)).toBe(Math.round(boxes[0]!.height));
      }
    });
  }

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`cards de projeto: mídias com a mesma altura, sem ampliar a imagem, em ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      const images = page.locator('#projetos ul.reveal').first().locator(':scope > li img');
      await expect(images).toHaveCount(4);
      for (const img of await images.all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      const media = await images.evaluateAll((els) =>
        (els as HTMLImageElement[]).map((el) => {
          const box = el.getBoundingClientRect();
          // naturalWidth/Height seguem o `sizes` pedido; com object-cover a escala é a maior entre largura e altura.
          // Acima de 1, o navegador teria pedido uma fonte menor que a área exibida (imagem ampliada, sem nitidez).
          return { height: Math.round(box.height), scale: Math.max(box.width / el.naturalWidth, box.height / el.naturalHeight) };
        }),
      );
      for (const m of media) {
        expect(m.height).toBe(media[0]!.height);
        expect(m.scale).toBeLessThanOrEqual(1.01);
      }
    });
  }

  test.describe('mobile', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('carrossel de IA rola por teclado e atualiza o indicador', async ({ page }) => {
      await page.goto('/');
      const track = page.locator('#ai-capabilities');
      await track.scrollIntoViewIfNeeded();
      await expect(page.getByText(/^1\/6 · deslize/)).toBeVisible();
      await track.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      await expect(page.getByText(/^[2-6]\/6 · deslize/)).toBeVisible();
    });

    test('Stack em acordeão com Front-end aberto e aria-expanded', async ({ page }) => {
      await page.goto('/');
      const toggles = page.locator('#stack button[aria-expanded]');
      await expect(toggles).toHaveCount(6);
      await expect(toggles.nth(0)).toHaveAttribute('aria-expanded', 'true');
      await expect(toggles.nth(1)).toHaveAttribute('aria-expanded', 'false');
      const backEndChips = page.locator('#stack > div > ul > li').nth(1).getByText('NestJS', { exact: true });
      await expect(backEndChips).toBeHidden();
      await toggles.nth(1).click();
      await expect(toggles.nth(1)).toHaveAttribute('aria-expanded', 'true');
      await expect(backEndChips).toBeVisible();
    });

    test('timeline mostra destaques só das 3 primeiras até pedir todas', async ({ page }) => {
      await page.goto('/');
      const items = page.locator('#timeline-list > li');
      await expect(items.nth(0).locator('ul')).toBeVisible();
      await expect(items.nth(3).locator('ul')).toBeHidden();
      await page.getByRole('button', { name: /Ver detalhes de todas/i }).click();
      await expect(items.nth(3).locator('ul')).toBeVisible();
    });
  });

  test('no desktop todo o conteúdo da Stack fica visível', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#stack').getByText('NestJS', { exact: true })).toBeVisible();
    await expect(page.locator('#stack').getByText('Azure DevOps', { exact: true })).toBeVisible();
    await expect(page.locator('#stack button[aria-expanded]').first()).toBeHidden();
  });

  test('cards de projeto levam às páginas no idioma atual', async ({ page }) => {
    await page.goto('/');
    await page.locator('#projetos').getByRole('link', { name: 'Ver projeto: Scalare Orbit' }).click();
    await expect(page).toHaveURL(/\/projetos\/scalare-orbit$/);
    await page.goto('/en');
    await page.locator('#projetos').getByRole('link', { name: 'View project: Scalare Orbit' }).click();
    await expect(page).toHaveURL(/\/en\/projects\/scalare-orbit$/);
  });

  test('Sr. Maromba mostra a capa do projeto no lugar da capa decorativa', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#projetos li').filter({ hasText: 'Sr. Maromba' });
    await expect(card.locator('img')).toHaveCount(1);
    await expect(card.locator('[aria-hidden="true"].isolate')).toHaveCount(0);
  });

  test('contato: mailto e links externos seguros', async ({ page }) => {
    await page.goto('/');
    const contact = page.locator('#contato');
    await expect(contact.locator('a[href="mailto:eduardodrozda@outlook.com"]').first()).toBeVisible();
    for (const name of ['GitHub', 'LinkedIn']) {
      const link = contact.getByRole('link', { name: new RegExp(name) });
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
