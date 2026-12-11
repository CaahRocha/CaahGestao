/**
 * Dados de teste reutilizáveis
 * Timestamp garante nome único a cada execução — evita duplicatas no banco
 */
const TS = Date.now();

const USUARIO_ADMIN = { login: 'admin', senha: 'admin123' };
const USUARIO_CAIXA = { login: 'caixa', senha: 'caixa123' };

const PRODUTO_TESTE = {
  nome:         `Produto PW ${TS}`,
  unidade:      'UN',
  preco_venda:  '10.00',
  preco_custo:  '5.00',
  estoque:      '100',
  estoque_min:  '10',
};

const CLIENTE_TESTE = {
  nome:         `Cliente PW ${TS}`,
  telefone:     '11999990000',
  endereco:     'Rua dos Testes, 123',
  limite_fiado: '500',
};

module.exports = { USUARIO_ADMIN, USUARIO_CAIXA, PRODUTO_TESTE, CLIENTE_TESTE };
