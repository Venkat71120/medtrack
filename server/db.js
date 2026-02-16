const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'medtrack.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initTables();
  }
  return db;
}

function initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'tablet',
      units REAL NOT NULL,
      frequency TEXT DEFAULT 'twice_daily',
      custom_per_day REAL DEFAULT 2,
      cost_per_unit REAL DEFAULT 0,
      start_date TEXT NOT NULL,
      timing TEXT DEFAULT '',
      notify_days_before INTEGER DEFAULT 3,
      notify_email TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      doctor_name TEXT NOT NULL,
      date TEXT NOT NULL,
      cost REAL DEFAULT 0,
      notes TEXT DEFAULT '',
      notify_days_before INTEGER DEFAULT 2,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY,
      appointment_id TEXT NOT NULL,
      name TEXT NOT NULL,
      cost REAL DEFAULT 0,
      days_before INTEGER DEFAULT 3,
      FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notification_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      message TEXT,
      sent_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Insert default settings if not exist
  const existing = db.prepare('SELECT key FROM settings WHERE key = ?').get('notification_email');
  if (!existing) {
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('notification_email', '');
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('notification_phone', '');
  }
}

module.exports = { getDb };
