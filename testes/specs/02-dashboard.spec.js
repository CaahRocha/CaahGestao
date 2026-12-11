const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('📊 Dashboard / Início', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Dashboard carrega os cards principais', async ({ page }) => {
    await expect(page.locator('.stat-card').first()).toBeVisible();
    // Deve ter pelo menos 4 cards
    const cards = page.locator('.stat-card');
    await expect(cards).toHaveCount(await cards.count());
    expect(await cards.count()).toBeGreaterThanOrEqual(4);
  });

  test('Botão Novo Pedido está visível', async ({ page }) => {
    await expect(page.locator('text=Novo Pedido')).toBeVisible();
  });

  test('Saudação com nome do usuário', async ({ page }) => {
    const titulo = page.locator('.page-title');
    await expect(titulo).toContainText('Administrador');
  });

});
