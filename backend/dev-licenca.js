// Ativa licença de desenvolvedor (para uso na sua máquina)
const db = require('./src/models/db');

db.prepare(`
  INSERT INTO configuracoes (chave, valor)
  VALUES ('licenca_expira', '2099-12-31')
  ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor
`).run();

console.log('');
console.log('  ✅ Modo desenvolvedor ativado!');
console.log('  Licença válida até 31/12/2099.');
console.log('  Use nos clientes: CORRIGIR_LICENCA.bat ou RENOVAR.bat');
console.log('');
