const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('⚙️ Usuários', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('text=Usuários');
    await page.waitForURL('/usuarios');
  });

  test('Página de usuários carrega (admin only)', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Usuários');
    await expect(page.locator('text=+ Novo Usuário')).toBeVisible();
  });

  test('Lista usuários existentes', async ({ page }) => {
    const rows = page.locator('table tbody tr');
    expect(await rows.count()).toBeGreaterThanOrEqual(2); // admin + caixa
  });

  test('Usuário admin está na lista', async ({ page }) => {
    await expect(page.locator('text=Administrador')).toBeVisible();
    await expect(page.locator('text=Admin')).toBeVisible();
  });

  test('Caixa não acessa página de usuários', async ({ page }) => {
    // Logout e login como caixa
    await page.click('button.logout-btn');
    await page.waitForURL('/login');

    await page.fill('input[type="text"]', 'caixa');
    await page.fill('input[type="password"]', 'caixa123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    // Tentar acessar diretamente
    await page.goto('/usuarios');
    // Deve redirecionar para início (sem permissão)
    await expect(page).not.toHaveURL('/usuarios');
  });

});
