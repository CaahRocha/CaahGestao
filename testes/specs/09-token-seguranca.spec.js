const { test, expect } = require('@playwright/test');
const { login } = require('../helpers/auth');

test.describe('🔑 Segurança do Token JWT', () => {

  // ── ESTRUTURA DO TOKEN ──────────────────────────────────────────────────

  test('Token é gerado após login bem-sucedido', async ({ page }) => {
    await login(page);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
    expect(token.length).toBeGreaterThan(50);
  });

  test('Token tem formato JWT válido (3 partes separadas por ponto)', async ({ page }) => {
    await login(page);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    const partes = token.split('.');
    expect(partes).toHaveLength(3);
    // Cada parte deve ser base64 válido
    expect(partes[0].length).toBeGreaterThan(0);
    expect(partes[1].length).toBeGreaterThan(0);
    expect(partes[2].length).toBeGreaterThan(0);
  });

  test('Token contém dados corretos do admin', async ({ page }) => {
    await login(page);
    const payload = await page.evaluate(() => {
      const t = localStorage.getItem('token');
      return JSON.parse(atob(t.split('.')[1]));
    });
    expect(payload.id).toBeDefined();
    expect(payload.login).toBe('admin');
    expect(payload.perfil).toBe('admin');
    expect(payload.nome).toBe('Administrador');
  });

  test('Token tem expiração de 8 horas (28800 segundos)', async ({ page }) => {
    await login(page);
    const payload = await page.evaluate(() => {
      const t = localStorage.getItem('token');
      return JSON.parse(atob(t.split('.')[1]));
    });
    expect(payload.exp).toBeDefined();
    expect(payload.iat).toBeDefined();
    const duracao = payload.exp - payload.iat;
    expect(duracao).toBe(28800); // 8h em segundos
  });

  test('Token do caixa tem perfil correto', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.fill('input[type="text"]', 'caixa');
    await page.fill('input[type="password"]', 'caixa123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    const payload = await page.evaluate(() => {
      const t = localStorage.getItem('token');
      return JSON.parse(atob(t.split('.')[1]));
    });
    expect(payload.perfil).toBe('caixa');
    expect(payload.login).toBe('caixa');
  });

  // ── PERSISTÊNCIA ────────────────────────────────────────────────────────

  test('Token persiste ao recarregar a página', async ({ page }) => {
    await login(page);
    const tokenAntes = await page.evaluate(() => localStorage.getItem('token'));

    await page.reload();

    const tokenDepois = await page.evaluate(() => localStorage.getItem('token'));
    expect(tokenDepois).toBe(tokenAntes);
    // Deve continuar logado na página inicial
    await expect(page).toHaveURL('/');
    await expect(page.locator('.user-name')).toBeVisible();
  });

  test('Remover token do localStorage redireciona para login', async ({ page }) => {
    await login(page);
    // Apagar o token manualmente
    await page.evaluate(() => localStorage.removeItem('token'));
    // Tentar navegar para rota protegida
    await page.goto('/produtos');
    // ProtectedRoute deve redirecionar para login
    await expect(page).toHaveURL('/login');
  });

  // ── ACESSO POR PERFIL ───────────────────────────────────────────────────

  test('Token admin acessa páginas de administração', async ({ page }) => {
    await login(page);
    await page.goto('/usuarios');
    await expect(page).toHaveURL('/usuarios');
    await expect(page.locator('.page-title')).toContainText('Usuários');
  });

  test('Token admin acessa relatórios', async ({ page }) => {
    await login(page);
    await page.goto('/relatorios');
    await expect(page).toHaveURL('/relatorios');
    await expect(page.locator('.page-title')).toContainText('Relatórios');
  });

  test('Token caixa não acessa usuários (redirecionado)', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.fill('input[type="text"]', 'caixa');
    await page.fill('input[type="password"]', 'caixa123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.goto('/usuarios');
    // AdminRoute deve redirecionar pro início
    await expect(page).not.toHaveURL('/usuarios');
  });

  test('Token caixa não acessa relatórios (redirecionado)', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.fill('input[type="text"]', 'caixa');
    await page.fill('input[type="password"]', 'caixa123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.goto('/relatorios');
    await expect(page).not.toHaveURL('/relatorios');
  });

  // ── VALIDAÇÃO NA API ────────────────────────────────────────────────────

  test('Requisição sem token retorna 401', async ({ page }) => {
    await page.goto('/');
    const status = await page.evaluate(async () => {
      const r = await fetch('/api/produtos');
      return r.status;
    });
    expect(status).toBe(401);
  });

  test('Token manipulado/inválido é rejeitado pela API (401)', async ({ page }) => {
    await login(page);
    const status = await page.evaluate(async () => {
      const r = await fetch('/api/produtos', {
        headers: { Authorization: 'Bearer token.invalido.forjado' }
      });
      return r.status;
    });
    expect(status).toBe(401);
  });

  test('Token de caixa é bloqueado em rota admin da API (403)', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.fill('input[type="text"]', 'caixa');
    await page.fill('input[type="password"]', 'caixa123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    const status = await page.evaluate(async () => {
      const token = localStorage.getItem('token');
      const r = await fetch('/api/usuarios', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return r.status;
    });
    expect(status).toBe(403);
  });

  test('Token admin válido acessa API de produtos (200)', async ({ page }) => {
    await login(page);
    const status = await page.evaluate(async () => {
      const token = localStorage.getItem('token');
      const r = await fetch('/api/produtos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return r.status;
    });
    expect(status).toBe(200);
  });

});
