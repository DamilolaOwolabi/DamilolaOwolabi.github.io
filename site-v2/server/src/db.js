/**
 * SQLite storage using Node's built-in node:sqlite module (Node 22.13+),
 * so there is no native package to compile on install.
 */
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export function openDb(file = process.env.DB_PATH || "./data/messages.db") {
  const path = file === ":memory:" ? file : resolve(file);
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });

  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    NOT NULL,
      message    TEXT    NOT NULL,
      ip_hash    TEXT,
      user_agent TEXT,
      created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      read       INTEGER NOT NULL DEFAULT 0
    );
  `);

  const insert = db.prepare(
    "INSERT INTO messages (name, email, message, ip_hash, user_agent) VALUES (?, ?, ?, ?, ?)"
  );
  const list = db.prepare(
    "SELECT id, name, email, message, created_at, read FROM messages ORDER BY id DESC LIMIT ? OFFSET ?"
  );
  const markRead = db.prepare("UPDATE messages SET read = 1 WHERE id = ?");

  return {
    /** Saves a message and returns its new id. */
    save({ name, email, message, ipHash, userAgent }) {
      const result = insert.run(name, email, message, ipHash ?? null, userAgent ?? null);
      return Number(result.lastInsertRowid);
    },
    list(limit = 50, offset = 0) {
      return list.all(limit, offset);
    },
    markRead(id) {
      return markRead.run(id).changes > 0;
    },
    close() {
      db.close();
    },
  };
}
