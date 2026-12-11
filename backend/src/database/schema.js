const db = require('../models/db');
const bcrypt = require('bcryptjs');

// Criar todas as tabelas do sistema
const criarTabelas = () => {

  // Tabela de usuários (login em vez de email)
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      login TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL,
      perfil TEXT NOT NULL CHECK(perfil IN ('admin', 'caixa')),
      ativo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de categorias de produtos
  db.exec(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de produtos
  db.exec(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT UNIQUE,
      codigo_barras TEXT UNIQUE,
      nome TEXT NOT NULL,
      categoria_id INTEGER,
      unidade TEXT DEFAULT 'UN',
      preco_custo REAL DEFAULT 0,
      preco_venda REAL NOT NULL,
      estoque_atual REAL DEFAULT 0,
      estoque_minimo REAL DEFAULT 0,
      ativo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    )
  `);

  // Tabela de clientes
  db.exec(`
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      telefone TEXT,
      endereco TEXT,
      limite_fiado REAL DEFAULT 0,
      ativo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de pedidos
  db.exec(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER,
      usuario_id INTEGER NOT NULL,
      status TEXT DEFAULT 'aberto' CHECK(status IN ('aberto', 'fechado', 'cancelado')),
      total REAL DEFAULT 0,
      forma_pagamento TEXT CHECK(forma_pagamento IN ('dinheiro', 'pix', 'cartao', 'fiado')),
      observacao TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabela de itens do pedido
  // produto_id pode ser NULL para itens avulsos (sem produto cadastrado)
  db.exec(`
    CREATE TABLE IF NOT EXISTS pedido_itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      produto_id INTEGER,
      nome_produto TEXT,
      quantidade REAL NOT NULL,
      preco_unitario REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
      FOREIGN KEY (produto_id) REFERENCES produtos(id)
    )
  `);

  // Tabela de movimentações de estoque
  db.exec(`
    CREATE TABLE IF NOT EXISTS estoque_movimentacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      produto_id INTEGER NOT NULL,
      tipo TEXT NOT NULL CHECK(tipo IN ('entrada', 'saida', 'ajuste')),
      quantidade REAL NOT NULL,
      motivo TEXT,
      usuario_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (produto_id) REFERENCES produtos(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabela de fiado (contas a receber)
  db.exec(`
    CREATE TABLE IF NOT EXISTS fiado (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      pedido_id INTEGER,
      valor_original REAL NOT NULL,
      valor_pago REAL DEFAULT 0,
      status TEXT DEFAULT 'aberto' CHECK(status IN ('aberto', 'pago', 'parcial')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id),
      FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
    )
  `);

  // Tabela de pagamentos do fiado
  db.exec(`
    CREATE TABLE IF NOT EXISTS fiado_pagamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fiado_id INTEGER NOT NULL,
      valor REAL NOT NULL,
      observacao TEXT,
      usuario_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (fiado_id) REFERENCES fiado(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabela de caixa
  db.exec(`
    CREATE TABLE IF NOT EXISTS caixa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL CHECK(tipo IN ('entrada', 'saida')),
      valor REAL NOT NULL,
      descricao TEXT,
      forma_pagamento TEXT,
      pedido_id INTEGER,
      usuario_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  console.log('✅ Tabelas criadas com sucesso!');
};

// Criar usuários padrão se não existirem
const criarUsuariosPadrao = () => {
  const adminExiste = db.prepare('SELECT id FROM usuarios WHERE login = ?').get('admin');
  if (!adminExiste) {
    const senha = bcrypt.hashSync('admin123', 10);
    db.prepare(`INSERT INTO usuarios (nome, login, senha, perfil) VALUES (?, ?, ?, ?)`).run('Administrador', 'admin', senha, 'admin');
  }

  const caixaExiste = db.prepare('SELECT id FROM usuarios WHERE login = ?').get('caixa');
  if (!caixaExiste) {
    const senha = bcrypt.hashSync('caixa123', 10);
    db.prepare(`INSERT INTO usuarios (nome, login, senha, perfil) VALUES (?, ?, ?, ?)`).run('Caixa', 'caixa', senha, 'caixa');
  }
};

// Inicializar licença padrão de 30 dias se for a primeira instalação
const criarLicencaInicial = () => {
  const licencaExiste = db.prepare("SELECT id FROM configuracoes WHERE chave = 'licenca_expira'").get();
  if (!licencaExiste) {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);
    const dataExpiry = expiry.toISOString().split('T')[0];
    db.prepare(`INSERT INTO configuracoes (chave, valor) VALUES ('licenca_expira', ?)`).run(dataExpiry);
    console.log(`✅ Licença inicial: válida por 30 dias até ${dataExpiry}`);
  }
};

// Criar categorias padrão genéricas (funciona pra qualquer comércio)
const criarCategoriasPadrao = () => {
  const categorias = [
    'Alimentação',
    'Bebidas',
    'Limpeza',
    'Higiene Pessoal',
    'Frios e Laticínios',
    'Mercearia',
    'Outros'
  ];
  const inserir = db.prepare('INSERT OR IGNORE INTO categorias (nome) VALUES (?)');
  categorias.forEach(cat => inserir.run(cat));
  console.log('✅ Categorias padrão criadas!');
};

// Inicializar banco
criarTabelas();
criarUsuariosPadrao();
criarCategoriasPadrao();

// Migrações (rodam antes da licença pois criam tabela configuracoes)
const migracoes = () => {
  try {
    db.exec('ALTER TABLE produtos ADD COLUMN codigo_barras TEXT');
    console.log('✅ Migração: coluna codigo_barras adicionada.');
  } catch (e) { /* coluna já existe */ }

  // Migração: adicionar débito e crédito como formas de pagamento
  try {
    // Verificar se a migração já foi feita
    const tbl = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='pedidos'").get();

    // Checar se pedidos_novo existe (migração incompleta anterior)
    const tblNovo = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='pedidos_novo'").get();
    if (tblNovo && !tbl) {
      // Renomear pedidos_novo para pedidos (completar migração anterior)
      db.pragma('foreign_keys = OFF');
      db.exec('ALTER TABLE pedidos_novo RENAME TO pedidos');
      db.pragma('foreign_keys = ON');
      console.log('✅ Migração recuperada: pedidos_novo → pedidos');
    } else if (tblNovo && tbl) {
      // Ambos existem, dropar o novo
      db.pragma('foreign_keys = OFF');
      db.exec('DROP TABLE pedidos_novo');
      db.pragma('foreign_keys = ON');
    }

    // Verificar se ainda precisa migrar (sem debito no schema)
    const tblAtual = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='pedidos'").get();
    if (tblAtual && !tblAtual.sql.includes('debito')) {
      db.pragma('foreign_keys = OFF');
      db.exec(`
        CREATE TABLE pedidos_v2 (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          cliente_id INTEGER,
          usuario_id INTEGER NOT NULL,
          status TEXT DEFAULT 'aberto',
          total REAL DEFAULT 0,
          forma_pagamento TEXT,
          observacao TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      db.exec('INSERT INTO pedidos_v2 SELECT id,cliente_id,usuario_id,status,total,forma_pagamento,observacao,created_at FROM pedidos');
      db.exec('DROP TABLE pedidos');
      db.exec('ALTER TABLE pedidos_v2 RENAME TO pedidos');
      db.pragma('foreign_keys = ON');
      console.log('✅ Migração: débito e crédito habilitados.');
    }
  } catch (e) { console.log('Migração debito/credito erro:', e.message); db.pragma('foreign_keys = ON'); }

  // Migração: adicionar categorias genéricas para ControleMais
  try {
    const novas = ['Alimentação', 'Bebidas', 'Limpeza', 'Higiene Pessoal', 'Frios e Laticínios', 'Mercearia'];
    const inserir = db.prepare('INSERT OR IGNORE INTO categorias (nome) VALUES (?)');
    novas.forEach(c => inserir.run(c));
  } catch (e) { /* categorias já existem */ }
  db.exec(`
    CREATE TABLE IF NOT EXISTS configuracoes (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      chave TEXT UNIQUE NOT NULL,
      valor TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
};
migracoes();

// Licença inicial DEPOIS das migrações (configuracoes já existe aqui)
criarLicencaInicial();

module.exports = db;
