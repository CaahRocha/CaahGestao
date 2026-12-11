const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('🛒 Pedidos', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Listar pedidos', async ({ page }) => {
    await page.click('text=Pedidos');
    await page.waitForURL('/pedidos');
    await expect(page.locator('.page-title')).toContainText('Pedidos');
    await expect(page.locator('text=+ Novo Pedido')).toBeVisible();
  });

  test('Criar novo pedido e adicionar item avulso', async ({ page }) => {
    await page.click('text=Pedidos');
    await page.click('text=+ Novo Pedido');

    // Aguarda o pedido ser criado e redirecionar
    await page.waitForURL(/\/pedidos\/\d+/);
    await expect(page.locator('.page-title')).toContainText('Pedido #');

    // Trocar para aba Item Avulso
    await page.click('text=Item Avulso');

    // Preencher item avulso
    await page.locator('input[placeholder*="Cerveja"]').fill('Produto Avulso Teste');
    await page.locator('input[placeholder="0,00"]').fill('15.00');

    // Adicionar
    await page.click('text=+ Adicionar Item Avulso');

    // Verificar que item foi adicionado
    await expect(page.locator('text=Produto Avulso Teste')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('text=1 item')).toBeVisible();
  });

  test('Fechar pedido com pagamento em dinheiro', async ({ page }) => {
    // Ir para pedidos e criar um novo
    await page.click('text=Pedidos');
    await page.click('text=+ Novo Pedido');
    await page.waitForURL(/\/pedidos\/\d+/);

    // Adicionar item avulso
    await page.click('text=Item Avulso');
    await page.locator('input[placeholder*="Cerveja"]').fill('Item Teste Fechamento');
    await page.locator('input[placeholder="0,00"]').fill('20.00');
    await page.click('text=+ Adicionar Item Avulso');
    await page.waitForTimeout(1000);

    // Fechar pedido
    await page.click('button:has-text("Fechar Pedido")');

    // Selecionar dinheiro
    await page.click('button:has-text("Dinheiro")');

    // Confirmar
    await page.click('button:has-text("Confirmar")');

    // Deve redirecionar para lista de pedidos
    await page.waitForURL('/pedidos');
    await expect(page.locator('.badge-success').first()).toBeVisible();
  });

  test('Formulários de pagamento aparecem ao fechar pedido', async ({ page }) => {
    await page.click('text=Pedidos');
    await page.click('text=+ Novo Pedido');
    await page.waitForURL(/\/pedidos\/\d+/);

    // Adicionar item rápido
    await page.click('text=Item Avulso');
    await page.locator('input[placeholder*="Cerveja"]').fill('Teste Pagamento');
    await page.locator('input[placeholder="0,00"]').fill('5.00');
    await page.click('text=+ Adicionar Item Avulso');
    await page.waitForTimeout(500);

    await page.click('button:has-text("Fechar Pedido")');

    // Verifica se todos os botões de pagamento aparecem
    await expect(page.locator('button:has-text("Dinheiro")')).toBeVisible();
    await expect(page.locator('button:has-text("PIX")')).toBeVisible();
    await expect(page.locator('button:has-text("Débito")')).toBeVisible();
    await expect(page.locator('button:has-text("Crédito")')).toBeVisible();
    await expect(page.locator('button:has-text("Fiado")')).toBeVisible();
  });

});
