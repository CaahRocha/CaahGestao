const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('📦 Estoque', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('text=Estoque');
    await page.waitForURL('/estoque');
  });

  test('Página de estoque carrega', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Estoque');
    await expect(page.locator('text=↑ Entrada')).toBeVisible();
  });

  test('Registrar entrada de estoque', async ({ page }) => {
    await page.click('text=↑ Entrada');

    // Modal deve abrir
    await expect(page.locator('.modal-title')).toContainText('Entrada');

    // Selecionar produto
    const select = page.locator('.modal select').first();
    const options = await select.locator('option').count();
    if (options > 1) {
      await select.selectOption({ index: 1 });
      await page.locator('.modal input[type="number"]').first().fill('10');
      await page.locator('.modal input[placeholder*="Entrada"]').fill('Entrada manual teste');
      await page.click('text=Confirmar Entrada');
      await expect(page.locator('.modal')).not.toBeVisible({ timeout: 5_000 });
    }
  });

  test('Aba de movimentações lista entradas e saídas', async ({ page }) => {
    await page.click('text=Movimentações');
    await expect(page.locator('table')).toBeVisible();
  });

  test('Filtro de estoque baixo funciona', async ({ page }) => {
    const checkbox = page.locator('input[type="checkbox"]');
    await checkbox.check();
    await page.waitForTimeout(500);
    // Depois de filtrar, qualquer resultado deve ter badge warning ou danger
    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      await expect(rows.first().locator('.badge')).toBeVisible();
    }
  });

});
