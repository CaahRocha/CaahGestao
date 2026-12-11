const { test, expect } = require('@playwright/test');
const { USUARIO_ADMIN, USUARIO_CAIXA } = require('../helpers/dados');

test.describe('🔐 Login e Autenticação', () => {

  test('Login admin com credenciais corretas', async ({ page }) => {
    // Limpar sessão anterior
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await expect(page.locator('.login-title')).toContainText('Caah Gestão');

    await page.fill('input[type="text"]', USUARIO_ADMIN.login);
    await page.fill('input[type="password"]', USUARIO_ADMIN.senha);
    await page.click('button[type="submit"]');

    await page.waitForURL('/');
    await expect(page.locator('.user-name')).toContainText('Administrador');
    await expect(page.locator('.user-badge.admin')).toBeVisible();
  });

  test('Login caixa com credenciais corretas', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.fill('input[type="text"]', USUARIO_CAIXA.login);
    await page.fill('input[type="password"]', USUARIO_CAIXA.senha);
    await page.click('button[type="submit"]');

    await page.waitForURL('/');
    await expect(page.locator('.user-badge.caixa')).toBeVisible();

    // Caixa NÃO deve ver as opções de administração
    await expect(page.locator('.nav-item', { hasText: 'Produtos' })).not.toBeVisible();
  });

  test('Login com senha errada exibe erro', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.fill('input[type="text"]', 'admin');
    await page.fill('input[type="password"]', 'senhaerrada123');
    await page.click('button[type="submit"]');

    // Aguardar o erro aparecer (agora o 401 não redireciona mais no login)
    await expect(page.locator('.alert-danger')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.alert-danger')).toContainText('incorretos');
    await expect(page).toHaveURL('/login');
  });

  test('Logout redireciona para login', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.fill('input[type="text"]', USUARIO_ADMIN.login);
    await page.fill('input[type="password"]', USUARIO_ADMIN.senha);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.click('button.logout-btn');
    await page.waitForURL('/login');
    await expect(page.locator('.login-title')).toBeVisible();
  });

});
