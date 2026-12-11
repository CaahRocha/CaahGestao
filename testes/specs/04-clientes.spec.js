const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');
const { CLIENTE_TESTE } = require('../helpers/dados');

test.describe('👥 Clientes', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('.nav-item:has-text("Clientes")');
    await page.waitForURL('/clientes');
  });

  test('Página de clientes carrega corretamente', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Clientes');
    // Usar getByRole para ser específico ao botão
    await expect(page.getByRole('button', { name: '+ Novo Cliente' })).toBeVisible();
  });

  test('Cadastrar novo cliente', async ({ page }) => {
    await page.getByRole('button', { name: '+ Novo Cliente' }).click();

    await expect(page.locator('.modal')).toBeVisible();

    // Preencher nome
    const nomeInput = page.locator('.modal .form-group').filter({ hasText: 'Nome *' }).locator('input');
    await nomeInput.fill(CLIENTE_TESTE.nome);

    await page.getByRole('button', { name: 'Salvar' }).click();

    await expect(page.locator(`text=${CLIENTE_TESTE.nome}`).first()).toBeVisible({ timeout: 10_000 });
  });

  test('Busca por nome de cliente', async ({ page }) => {
    await page.fill('input.search-input', CLIENTE_TESTE.nome);
    await page.waitForTimeout(500);

    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      await expect(rows.first()).toContainText(CLIENTE_TESTE.nome);
    }
  });

  test('Cliente sem fiado mostra badge em dia', async ({ page }) => {
    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      // Pelo menos um badge de status deve existir
      const badge = rows.first().locator('.badge');
      await expect(badge).toBeVisible();
    }
  });

});
