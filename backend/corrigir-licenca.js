// Corrige a licença diretamente no banco
// Inicializa o banco e cria tabelas se necessário
require('./src/database/schema');

const db = require('./src/models/db');

// Forçar checkpoint do WAL para garantir que os dados sejam persistidos
try {
  db.pragma('wal_checkpoint(TRUNCATE)');
  console.log('✅ Dados do WAL mesclados no banco principal');
} catch (e) {
  // WAL pode não existir em banco novo
}

// Renovar licença por 30 dias
const expiry = new Date();
expiry.setDate(expiry.getDate() + 30);
const data = expiry.toISOString().split('T')[0];

db.prepare(`
  INSERT INTO configuracoes (chave, valor)
  VALUES ('licenca_expira', ?)
  ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor
`).run(data);

const result = db.prepare("SELECT valor FROM configuracoes WHERE chave='licenca_expira'").get();
console.log('✅ Licença renovada até: ' + result.valor);

// Resumo dos dados no banco
const produtos   = db.prepare('SELECT COUNT(*) as n FROM produtos').get().n;
const clientes   = db.prepare('SELECT COUNT(*) as n FROM clientes').get().n;
const pedidos    = db.prepare('SELECT COUNT(*) as n FROM pedidos').get().n;

console.log('');
console.log('📊 Dados encontrados:');
console.log('   Produtos:', produtos);
console.log('   Clientes:', clientes);
console.log('   Pedidos:', pedidos);
console.log('');
console.log('Sistema liberado! Reinicie o INICIAR.bat.');
console.log('');
