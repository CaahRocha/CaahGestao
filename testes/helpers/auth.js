/**
 * Helpers de autenticação para os testes
 */

/**
 * Faz login no sistema
 * @param {import('@playwright/test').Page} page
 * @param {string} usuario - 'admin' ou 'caixa'
 * @param {string} senha
 */
async function login(page, usuario = 'admin', senha = 'admin123') {
  await page.goto('/login');

  await page.fill('input[type="text"]', usuario);
  await page.fill('input[type="password"]', senha);
  await page.click('button[type="submit"]');

  // Aguarda redirecionar para o início
  await page.waitForURL('/', { timeout: 10_000 });
}

/**
 * Faz logout do sistema
 * @param {import('@playwright/test').Page} page
 */
async function logout(page) {
  await page.click('button.logout-btn');
  await page.waitForURL('/login');
}

module.exports = { login, logout };
