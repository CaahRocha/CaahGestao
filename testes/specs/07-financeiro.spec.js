const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('💰 Financeiro', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('text=Financeiro');
    await page.waitForURL('/financeiro');
  });

  test('Página financeiro carrega com abas', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Financeiro');
    await expect(page.locator('text=Fiado')).toBeVisible();
    await expect(page.locator('text=Caixa do Dia')).toBeVisible();
  });

  test('Aba Caixa do Dia mostra resumo', async ({ page }) => {
    await page.click('text=Caixa do Dia');
    await expect(page.locator('text=Total de Entradas')).toBeVisible();
    await expect(page.locator('text=Total de Saídas')).toBeVisible();
    await expect(page.locator('text=Saldo do Dia')).toBeVisible();
  });

  test('Botão Enviar Relatório por Email está visível', async ({ page }) => {
    await page.click('text=Caixa do Dia');
    await expect(page.locator('text=Enviar Relatório')).toBeVisible();
  });

  test('Aba Fiado lista clientes com fiado', async ({ page }) => {
    await page.click('text=Fiado');
    await page.waitForTimeout(500);
    // Tabela ou estado vazio deve ser visível
    const tabela = page.locator('table');
    const vazio = page.locator('.empty-state');
    const temTabela = await tabela.isVisible().catch(() => false);
    const temVazio = await vazio.isVisible().catch(() => false);
    expect(temTabela || temVazio).toBeTruthy();
  });

});
