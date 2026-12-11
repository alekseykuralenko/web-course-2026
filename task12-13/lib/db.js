import path from 'node:path';
import Database from 'better-sqlite3';

// На Vercel файловая система только для чтения, писать можно лишь в /tmp
const DB_FILE = process.env.VERCEL ? '/tmp/zen-money.sqlite' : path.join(process.cwd(), 'database.sqlite');

const START_CATEGORIES = [
  ['Еда', 'expense'],
  ['Транспорт', 'expense'],
  ['Развлечения', 'expense'],
  ['Зарплата', 'income'],
  ['Подработка', 'income'],
];

function createDb() {
  const db = new Database(DB_FILE);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count === 0) {
    const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    START_CATEGORIES.forEach(([name, type]) => insert.run(name, type));
  }

  return db;
}

// Одно подключение на весь проект (в dev-режиме модули перезагружаются, поэтому кэш в globalThis)
const db = globalThis.zenMoneyDb ?? createDb();
globalThis.zenMoneyDb = db;

export default db;
