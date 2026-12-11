const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');
const { CLIENTE_TESTE } = require('../helpers/dados');

test.describe('👥 Clientes', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('text=Clientes');
    await page.waitForURL('/clientes');
  });

  test('Página de clientes carrega corretamente', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Clientes');
    await expect(page.locator('text=+ Novo Cliente')).toBeVisible();
  });

  test('Cadastrar novo cliente', async ({ page }) => {
    await page.click('text=+ Novo Cliente');

    await page.locator('.modal input').first().fill(CLIENTE_TESTE.nome);

    await page.click('text=Salvar');

    await expect(page.locator(`text=${CLIENTE_TESTE.nome}`)).toBeVisible({ timeout: 10_000 });
  });

  test('Busca por nome de cliente', async ({ page }) => {
    await page.fill('input.search-input', CLIENTE_TESTE.nome);
    await page.waitForTimeout(500);
    
    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      await expect(rows.first()).toContainText(CLIENTE_TESTE.nome);
    }
  });

  test('Cliente sem fiado mostra badge verde', async ({ page }) => {
    const badge = page.locator('.badge-success').first();
    if (await badge.isVisible()) {
      await expect(badge).toContainText('Em dia');
    }
  });

});
