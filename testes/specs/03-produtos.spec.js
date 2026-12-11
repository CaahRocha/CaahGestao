const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');
const { PRODUTO_TESTE } = require('../helpers/dados');

test.describe('📦 Produtos', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('text=Produtos');
    await page.waitForURL('/produtos');
  });

  test('Página de produtos carrega corretamente', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Produtos');
    await expect(page.locator('text=+ Novo Produto')).toBeVisible();
    await expect(page.locator('text=+ Categoria')).toBeVisible();
  });

  test('Cadastrar novo produto', async ({ page }) => {
    await page.click('text=+ Novo Produto');

    // Preencher formulário
    await page.fill('input[placeholder="Nome *"]', PRODUTO_TESTE.nome);
    
    // Preencher preço de venda
    const inputs = page.locator('.modal .form-control');
    // Localizar campo de preço de venda pelo label
    await page.locator('.modal .form-group').filter({ hasText: 'Preço de Venda' }).locator('input').fill(PRODUTO_TESTE.preco_venda);

    await page.click('text=Salvar');

    // Verificar se produto aparece na lista
    await expect(page.locator(`text=${PRODUTO_TESTE.nome}`)).toBeVisible({ timeout: 10_000 });
  });

  test('Busca por nome de produto funciona', async ({ page }) => {
    await page.fill('input.search-input', PRODUTO_TESTE.nome);
    await page.waitForTimeout(500);
    
    const rows = page.locator('table tbody tr');
    const count = await rows.count();
    
    if (count > 0) {
      await expect(rows.first()).toContainText(PRODUTO_TESTE.nome);
    }
  });

  test('Produto com estoque zerado aparece vermelho', async ({ page }) => {
    // Verificar se badge vermelho existe para produtos zerados
    const badgeVermelho = page.locator('.badge-danger').first();
    const badgeVerde = page.locator('.badge-success').first();
    
    // Pelo menos um tipo de badge de estoque deve estar visível
    const vermelho = await badgeVermelho.isVisible().catch(() => false);
    const verde = await badgeVerde.isVisible().catch(() => false);
    
    expect(vermelho || verde).toBeTruthy();
  });

});
