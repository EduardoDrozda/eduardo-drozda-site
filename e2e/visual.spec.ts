import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * Baseline visual (revisada manualmente contra os frames do Figma).
 * Atualize com `npx playwright test e2e/visual.spec.ts --update-snapshots` após revisar.
 */
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

/**
 * No CI, um navegador sem baseline commitada (ex.: WebKit na primeira execução) é pulado com aviso
 * em vez de falhar; o workflow manual `update_snapshots` gera as baselines no ambiente do CI.
 */
function requireBaseline(name: string) {
  const info = test.info();
  const missing = !existsSync(info.snapshotPath(name, { kind: 'screenshot' }));
  test.skip(!!process.env.CI && missing && info.config.updateSnapshots === 'missing', `baseline ${name} ausente para ${info.project.name}`);
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // carrega imagens lazy rolando até o fim e volta ao topo
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
}

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    test(`home (página inteira) ${vp.name}`, async ({ page }) => {
      requireBaseline(`home-${vp.name}.png`);
      await page.goto('/');
      await settle(page);
      await expect(page).toHaveScreenshot(`home-${vp.name}.png`, { fullPage: true, animations: 'disabled', maxDiffPixelRatio: 0.02 });
    });

    test(`projeto ${vp.name}`, async ({ page }) => {
      requireBaseline(`projeto-${vp.name}.png`);
      await page.goto('/projetos/scalare-orbit');
      await settle(page);
      await expect(page).toHaveScreenshot(`projeto-${vp.name}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
    });

    test(`currículo ${vp.name}`, async ({ page }) => {
      requireBaseline(`cv-${vp.name}.png`);
      await page.goto('/cv');
      await settle(page);
      await expect(page).toHaveScreenshot(`cv-${vp.name}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
    });
  });
}
