import { expect, test } from '@playwright/test';

test.describe('analytics sem cookies', () => {
  test('nenhum cookie, localStorage ou banner de consentimento', async ({ page, context }) => {
    for (const path of ['/', '/en/cv', '/projetos/scalare-orbit']) {
      await page.goto(path);
      await page.mouse.wheel(0, 4000);
      await page.waitForLoadState('networkidle');
      expect(await context.cookies(), path).toEqual([]);
      expect(await page.evaluate(() => localStorage.length), path).toBe(0);
      await expect(page.getByText(/cookies|consentimento|consent/i), path).toHaveCount(0);
    }
  });

  test('CTAs principais marcados com eventos da lista fechada', async ({ page }) => {
    await page.goto('/en');
    for (const a of await page.locator('a[download]').all()) await expect(a).toHaveAttribute('data-track', 'cv_open');
    for (const a of await page.locator('a[href="https://github.com/EduardoDrozda"]').all()) await expect(a).toHaveAttribute('data-track', 'github_open');
    for (const a of await page.locator('a[href="https://www.linkedin.com/in/eduardodrozda/"]').all()) await expect(a).toHaveAttribute('data-track', 'linkedin_open');
    await expect(page.locator('a[hreflang="pt-BR"]').first()).toHaveAttribute('data-track', 'lang_switch');
    await expect(page.locator('a[href="#projetos"][data-track="projects_view"]')).toHaveCount(1);
    await page.goto('/projetos/scalare-orbit');
    await expect(page.locator('a[href="https://www.scalaredata.com/orbit"]')).toHaveAttribute('data-track', 'project_live_open');
  });
});
