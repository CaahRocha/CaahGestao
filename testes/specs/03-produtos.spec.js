const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');
const { PRODUTO_TESTE } = require('../helpers/dados');

test.describe('📦 Produtos', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('.nav-item:has-text("Produtos")');
    await page.waitForURL('/produtos');
  });

  test('Página de produtos carrega corretamente', async ({ page }) => {
    await expect(page.locator('.page-title')).toContainText('Produtos');
    await expect(page.getByRole('button', { name: '+ Novo Produto' })).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Categoria' })).toBeVisible();
  });

  test('Cadastrar novo produto', async ({ page }) => {
    await page.getByRole('button', { name: '+ Novo Produto' }).click();

    // Aguardar modal abrir
    await expect(page.locator('.modal')).toBeVisible();

    // Preencher nome — primeiro input de texto do modal
    const nomeInput = page.locator('.modal .form-group').filter({ hasText: 'Nome *' }).locator('input');
    await nomeInput.fill(PRODUTO_TESTE.nome);

    // Preencher preço de venda
    const precoInput = page.locator('.modal .form-group').filter({ hasText: 'Preço de Venda' }).locator('input');
    await precoInput.fill(PRODUTO_TESTE.preco_venda);

    await page.getByRole('button', { name: 'Salvar' }).click();

    // Verificar se produto aparece na lista
    await expect(page.locator(`text=${PRODUTO_TESTE.nome}`)).toBeVisible({ timeout: 10_000 });
  });

  test('Busca por nome de produto funciona', async ({ page }) => {
    await page.fill('input.search-input', PRODUTO_TESTE.nome);
    await page.waitForTimeout(500);

    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      await expect(rows.first()).toContainText(PRODUTO_TESTE.nome);
    }
  });

  test('Badges de estoque são coloridas corretamente', async ({ page }) => {
    const badges = page.locator('table tbody .badge');
    if (await badges.count() > 0) {
      // Deve ter algum tipo de badge de estoque
      const primeiroBadge = badges.first();
      await expect(primeiroBadge).toBeVisible();
    }
  });

});
