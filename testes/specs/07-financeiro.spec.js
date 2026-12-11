const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('💰 Financeiro', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('.nav-item:has-text("Financeiro")');
    await page.waitForURL('/financeiro');
  });

  test('Página financeiro carrega com abas', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Financeiro');
    // Usar seletor específico para os botões das abas
    await expect(page.locator('.tab-btn').first()).toBeVisible();
    await expect(page.locator('.tabs')).toBeVisible();
  });

  test('Aba Caixa do Dia mostra resumo', async ({ page }) => {
    // Clicar na aba Caixa
    await page.locator('.tab-btn:has-text("Caixa")').click();
    await expect(page.locator('text=Total de Entradas')).toBeVisible();
    await expect(page.locator('text=Total de Saídas')).toBeVisible();
    await expect(page.locator('text=Saldo do Dia')).toBeVisible();
  });

  test('Botão Enviar Relatório por Email está visível', async ({ page }) => {
    await page.locator('.tab-btn:has-text("Caixa")').click();
    await expect(page.locator('button:has-text("Enviar Relatório")')).toBeVisible();
  });

  test('Aba Fiado mostra tabela ou estado vazio', async ({ page }) => {
    // Clicar na aba Fiado especificamente (tab-btn)
    await page.locator('.tab-btn').first().click();
    await page.waitForTimeout(500);

    const tabela = page.locator('table');
    const vazio = page.locator('.empty-state');
    const temTabela = await tabela.isVisible().catch(() => false);
    const temVazio = await vazio.isVisible().catch(() => false);
    expect(temTabela || temVazio).toBeTruthy();
  });

});
