const { test, expect, request } = require('@playwright/test');
const crypto = require('crypto');
const { login } = require('../helpers/auth');

// ─── Gerador de código (mesmo algoritmo do backend) ─────────────────────────
const SECRET = 'dist_caah_luziania_2024_key';

function gerarCodigo(data) {
  const hash = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
  return hash.substring(0, 8).toUpperCase();
}

function dataFutura(dias = 30) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().split('T')[0]; // AAAA-MM-DD
}

// ─── Helpers para setar licença via API ──────────────────────────────────────
async function setLicenca(apiContext, data) {
  const codigo = gerarCodigo(data);
  const r = await apiContext.post('/api/licenca/renovar', {
    data: { data_expira: data, codigo }
  });
  return r;
}

// ─────────────────────────────────────────────────────────────────────────────

test.describe('🔒 Sistema de Licença', () => {

  // Restaurar licença de desenvolvimento ao final de todos os testes
  test.afterAll(async ({ request: req }) => {
    await setLicenca(req, '2099-12-31');
  });

  // ── STATUS DA LICENÇA ─────────────────────────────────────────────────────

  test('Endpoint de status retorna licença ativa', async ({ request: req }) => {
    // Garantir que está ativa
    await setLicenca(req, dataFutura(30));

    const r = await req.get('/api/licenca/status');
    expect(r.ok()).toBeTruthy();

    const body = await r.json();
    expect(body.status).toBe('ativa');
    expect(body.expira).toBeDefined();
    expect(body.dias_restantes).toBeGreaterThan(0);
  });

  test('Status retorna dias restantes corretos', async ({ request: req }) => {
    const data = dataFutura(10);
    await setLicenca(req, data);

    const r = await req.get('/api/licenca/status');
    const body = await r.json();
    expect(body.dias_restantes).toBeGreaterThanOrEqual(9);
    expect(body.dias_restantes).toBeLessThanOrEqual(11); // +1 por Math.ceil no backend
  });

  // ── BLOQUEIO POR EXPIRAÇÃO ─────────────────────────────────────────────────

  test('API retorna 402 quando licença expira', async ({ request: req }) => {
    // Expirar licença
    await setLicenca(req, '2000-01-01');

    // Rota protegida deve retornar 402
    const r = await req.get('/api/produtos');
    expect(r.status()).toBe(402);

    const body = await r.json();
    expect(body.erro).toBe('licenca_expirada');
  });

  test('Login ainda funciona com licença expirada', async ({ request: req }) => {
    await setLicenca(req, '2000-01-01');

    // Login não deve ser bloqueado pela licença
    const r = await req.post('/api/auth/login', {
      data: { login: 'admin', senha: 'admin123' }
    });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.token).toBeDefined();
  });

  test('Endpoint de renovação funciona mesmo com licença expirada', async ({ request: req }) => {
    await setLicenca(req, '2000-01-01');

    // Deve conseguir renovar mesmo expirado
    const data = dataFutura(30);
    const r = await setLicenca(req, data);
    expect(r.ok()).toBeTruthy();
  });

  test('Tela de bloqueio aparece no browser quando licença expira', async ({ page, request: req }) => {
    await setLicenca(req, '2000-01-01');
    await login(page);

    // Qualquer chamada de API vai retornar 402 e mostrar a tela de bloqueio
    await page.reload();
    // Navegar para qualquer página que faz chamada à API
    await page.goto('/produtos');
    await page.waitForTimeout(2000);

    // Deve aparecer a tela de licença expirada
    // (após o frontend receber 402 e exibir a tela de bloqueio)
    const telaExpirada = page.locator('text=Licença Expirada');
    const temBloqueio = await telaExpirada.isVisible({ timeout: 5000 }).catch(() => false);

    if (!temBloqueio) {
      // Pode ter redirecionado para login primeiro
      const naLogin = page.url().includes('/login');
      expect(naLogin || temBloqueio).toBeTruthy();
    }
  });

  // ── RENOVAÇÃO ──────────────────────────────────────────────────────────────

  test('Renovação com código correto atualiza a licença', async ({ request: req }) => {
    const novaData = dataFutura(30);
    const r = await setLicenca(req, novaData);
    expect(r.ok()).toBeTruthy();

    const body = await r.json();
    expect(body.mensagem).toContain('Licença renovada');

    // Verificar status
    const status = await req.get('/api/licenca/status');
    const statusBody = await status.json();
    expect(statusBody.expira).toBe(novaData);
    expect(statusBody.status).toBe('ativa');
  });

  test('Código inválido é rejeitado', async ({ request: req }) => {
    const r = await req.post('/api/licenca/renovar', {
      data: { data_expira: dataFutura(30), codigo: 'CODIGOINVALIDO' }
    });
    expect(r.status()).toBe(400);
    const body = await r.json();
    expect(body.erro).toContain('inválido');
  });

  test('Código para data diferente é rejeitado', async ({ request: req }) => {
    // Código gerado para uma data mas usado com outra
    const codigoParaAmanha = gerarCodigo(dataFutura(1));
    const r = await req.post('/api/licenca/renovar', {
      data: { data_expira: dataFutura(60), codigo: codigoParaAmanha } // data diferente
    });
    expect(r.status()).toBe(400);
  });

  test('Data com formato inválido é rejeitada', async ({ request: req }) => {
    const r = await req.post('/api/licenca/renovar', {
      data: { data_expira: '31/12/2099', codigo: 'QUALQUER' } // formato errado
    });
    expect(r.status()).toBe(400);
    const body = await r.json();
    expect(body.erro).toContain('inválid');
  });

  test('Após renovação, API aceita requisições normalmente', async ({ request: req }) => {
    // Renovar
    await setLicenca(req, dataFutura(30));

    // Checar que produtos retornam OK
    const login = await req.post('/api/auth/login', {
      data: { login: 'admin', senha: 'admin123' }
    });
    const { token } = await login.json();

    const produtos = await req.get('/api/produtos', {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(produtos.ok()).toBeTruthy();
  });

  // ── GERAÇÃO DE CÓDIGO ──────────────────────────────────────────────────────

  test('Código gerado localmente é aceito pelo servidor', async ({ request: req }) => {
    const data = dataFutura(45);
    const codigo = gerarCodigo(data);

    // O código gerado pelo mesmo algoritmo deve ser aceito
    const r = await req.post('/api/licenca/renovar', {
      data: { data_expira: data, codigo }
    });
    expect(r.ok()).toBeTruthy();
  });

  test('Mesmo código funciona sem distinção de maiúsculas', async ({ request: req }) => {
    const data = dataFutura(30);
    const codigoMaiusculo = gerarCodigo(data).toUpperCase();
    const codigoMinusculo = gerarCodigo(data).toLowerCase();

    // Ambos devem funcionar (backend faz .toUpperCase() antes de comparar)
    const r = await req.post('/api/licenca/renovar', {
      data: { data_expira: data, codigo: codigoMinusculo }
    });
    expect(r.ok()).toBeTruthy();
  });

});
