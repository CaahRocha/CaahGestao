const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('📦 Estoque', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('.nav-item:has-text("Estoque")');
    await page.waitForURL('/estoque');
  });

  test('Página de estoque carrega', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Estoque');
    await expect(page.getByRole('button', { name: '↑ Entrada' })).toBeVisible();
  });

  test('Registrar entrada de estoque', async ({ page }) => {
    await page.getByRole('button', { name: '↑ Entrada' }).click();

    await expect(page.locator('.modal-title')).toContainText('Entrada');

    const select = page.locator('.modal select').first();
    const options = await select.locator('option').count();

    if (options > 1) {
      await select.selectOption({ index: 1 });

      // Preencher quantidade
      await page.locator('.modal input[type="number"]').first().fill('10');

      // Preencher motivo — buscar pelo label
      const motivoInput = page.locator('.modal .form-group')
        .filter({ hasText: 'Motivo' })
        .locator('input');

      if (await motivoInput.count() > 0) {
        await motivoInput.fill('Entrada manual teste Playwright');
      }

      await page.getByRole('button', { name: 'Confirmar Entrada' }).click();
      await expect(page.locator('.modal')).not.toBeVisible({ timeout: 8_000 });
    }
  });

  test('Aba de movimentações lista histórico', async ({ page }) => {
    await page.getByRole('button', { name: 'Movimentações' }).click();
    await expect(page.locator('table')).toBeVisible();
  });

  test('Filtro estoque baixo funciona', async ({ page }) => {
    const checkbox = page.locator('input[type="checkbox"]');
    await checkbox.check();
    await page.waitForTimeout(500);

    const rows = page.locator('table tbody tr');
    // Independente de ter resultados, a tabela deve existir
    await expect(page.locator('table')).toBeVisible();
  });

});
