import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "src/db/data.sqlite");
const db = new Database(dbPath);

// إنشاء جدول المستخدمين لو مش موجود
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'User',
    status TEXT NOT NULL DEFAULT 'Active'
  )
`).run();

export default db;