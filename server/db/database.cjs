const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// 确保data目录存在
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 创建数据库连接
const dbPath = path.join(dataDir, 'tournament.db');
const db = new Database(dbPath, { verbose: console.log });

// 启用WAL模式以提高性能
db.pragma('journal_mode = WAL');

// 初始化数据库表
function initializeTables() {
  // 创建用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建比赛表
  db.exec(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'pending',
      tournament_started INTEGER DEFAULT 0,
      preliminary_finished INTEGER DEFAULT 0,
      current_round INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建选手表
  db.exec(`
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      age INTEGER,
      contact TEXT,
      card_suit TEXT,
      card_value INTEGER,
      player_group INTEGER,
      pre_draw_group INTEGER,
      score INTEGER DEFAULT 0,
      player_rank INTEGER,
      has_drawn INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
    )
  `);

  // 创建比赛对阵表
  db.exec(`
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      round INTEGER NOT NULL,
      match_number INTEGER NOT NULL,
      player1_id INTEGER,
      player2_id INTEGER,
      score1 INTEGER,
      score2 INTEGER,
      winner_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
      FOREIGN KEY (player1_id) REFERENCES players(id) ON DELETE SET NULL,
      FOREIGN KEY (player2_id) REFERENCES players(id) ON DELETE SET NULL,
      FOREIGN KEY (winner_id) REFERENCES players(id) ON DELETE SET NULL
    )
  `);

  // 创建预赛比赛表
  db.exec(`
    CREATE TABLE IF NOT EXISTS preliminary_matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      player_group INTEGER NOT NULL,
      player1_id INTEGER,
      player2_id INTEGER,
      score1 INTEGER,
      score2 INTEGER,
      winner_id INTEGER,
      is_finished INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
      FOREIGN KEY (player1_id) REFERENCES players(id) ON DELETE SET NULL,
      FOREIGN KEY (player2_id) REFERENCES players(id) ON DELETE SET NULL,
      FOREIGN KEY (winner_id) REFERENCES players(id) ON DELETE SET NULL
    )
  `);

  // 插入默认管理员账号（如果不存在）
  const adminExists = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?').get('admin');
  if (adminExists.count === 0) {
    db.prepare('INSERT INTO users (username, password, is_admin) VALUES (?, ?, 1)').run('admin', '123456');
    console.log('默认管理员账号已创建 (用户名: admin, 密码: 123456)');
  }

  console.log('数据库表初始化完成');
}

// 初始化表
initializeTables();

module.exports = db;

