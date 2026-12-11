const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('⚙️ Usuários', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('.nav-item:has-text("Usuários")');
    await page.waitForURL('/usuarios');
  });

  test('Página de usuários carrega (admin only)', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Usuários');
    await expect(page.getByRole('button', { name: '+ Novo Usuário' })).toBeVisible();
  });

  test('Lista usuários existentes', async ({ page }) => {
    const rows = page.locator('table tbody tr');
    expect(await rows.count()).toBeGreaterThanOrEqual(2); // admin + caixa
  });

  test('Usuário admin está na lista', async ({ page }) => {
    // Buscar dentro da tabela especificamente
    const tabela = page.locator('table');
    await expect(tabela.locator('strong:has-text("Administrador")')).toBeVisible();
  });

  test('Badge admin aparece na tabela', async ({ page }) => {
    const tabela = page.locator('table');
    await expect(tabela.locator('.badge-info').first()).toBeVisible();
  });

  test('Caixa não acessa página de usuários', async ({ page }) => {
    await page.click('button.logout-btn');
    await page.waitForURL('/login');
    await page.evaluate(() => localStorage.clear());

    await page.fill('input[type="text"]', 'caixa');
    await page.fill('input[type="password"]', 'caixa123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.goto('/usuarios');
    await expect(page).not.toHaveURL('/usuarios');
  });

});
