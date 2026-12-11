# Testes Automatizados — Caah Gestão

Testes de ponta a ponta usando [Playwright](https://playwright.dev).

## Como rodar

1. **Inicie o sistema** com `INICIAR.bat` (precisa estar rodando)
2. Execute o **`TESTAR.bat`** na pasta raiz

## O que é testado

| Arquivo | O que valida |
|---|---|
| `01-login.spec.js` | Login admin, caixa, senha errada, logout |
| `02-dashboard.spec.js` | Cards do início, saudação, botões |
| `03-produtos.spec.js` | Listagem, cadastro, busca, cores de estoque |
| `04-clientes.spec.js` | Listagem, cadastro, busca, fiado |
| `05-pedidos.spec.js` | Criar pedido, item avulso, fechar com pagamentos |
| `06-estoque.spec.js` | Entrada, movimentações, filtro alerta |
| `07-financeiro.spec.js` | Fiado, caixa do dia, botão email |
| `08-usuarios.spec.js` | Listagem, permissão admin/caixa |

## Comandos úteis

```bash
# Rodar todos os testes
npx playwright test

# Rodar com interface visual (modo UI)
npx playwright test --ui

# Rodar mostrando o browser
npx playwright test --headed

# Rodar só um arquivo
npx playwright test 01-login

# Ver relatório dos últimos testes
npx playwright show-report
```
