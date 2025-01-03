import Database from 'better-sqlite3';

// Note: Outdated
export async function openDB() {
  const db = new Database('users.db', { verbose: console.log });

  // 更新数据库表结构，添加角色字段
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT CHECK(role IN ('teacher', 'student')) NOT NULL DEFAULT 'student' -- 添加角色字段
    );
  `);

  return db;
}
