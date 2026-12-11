const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './specs',
  timeout: 30_000,
  expect: { timeout: 8_000 },

  // Roda um teste por vez (banco SQLite compartilhado)
  fullyParallel: false,
  workers: 1,

  // Sem retry — testes com banco de dados não devem repetir (cria dados duplicados)
  retries: 0,
  reporter: [['html', { outputFolder: 'relatorio-html' }], ['list']],

  use: {
    baseURL: 'http://localhost:3001',
    headless: false,          // Mostra o browser pra você ver rodando
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'pt-BR',
  },
});
