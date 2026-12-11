import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PAGES = [
  '/',
  '/cv',
  '/projetos/scalare-orbit',
  '/projetos/sr-maromba',
  '/projetos/intraact',
  '/projetos/recruta-simples',
  '/projetos/jaque-rosa',
  '/en',
  '/en/cv',
  '/en/projects/scalare-orbit',
  '/en/projects/sr-maromba',
  '/en/projects/intraact',
  '/en/projects/recruta-simples',
  '/en/projects/jaque-rosa',
  '/nao-existe-xyz',
];

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
}

for (const path of PAGES) {
  test(`axe sem violações serious/critical: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('home e menu aberto sem violações serious/critical', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await seriousViolations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
  });
});
