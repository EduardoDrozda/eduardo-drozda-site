import { expect, test } from '@playwright/test';

test.describe('contato sem SMTP configurado', () => {
  for (const [path, title] of [
    ['/', 'Formulário temporariamente indisponível'],
    ['/en', 'Form temporarily unavailable'],
  ] as const) {
    test(`${path}: aviso de indisponível com mailto e sem botão de envio`, async ({ page }) => {
      await page.goto(path);
      const area = page.locator('#contact-form');
      await expect(area.getByText(title)).toBeVisible();
      await expect(area.getByRole('link', { name: 'eduardodrozda@outlook.com' })).toHaveAttribute('href', 'mailto:eduardodrozda@outlook.com');
      await expect(area.locator('form')).toHaveCount(0);
      await expect(area.getByRole('button')).toHaveCount(0);
    });
  }
});
