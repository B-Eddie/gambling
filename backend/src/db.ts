import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { env } from "node:process";

export type DB = Database.Database;

export const FREE_SPINS = 5;
export const DEPOSIT_CREDITS = 100;

let db: DB | null = null;

export function getDb(): DB {
  if (db) return db;
  const path = resolve(env.DATA_DIR ?? "data", "theorem-casino.db");
  mkdirSync(dirname(path), { recursive: true });
  db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  bootstrap(db);
  return db;
}

function bootstrap(d: DB): void {
  d.exec(`
    CREATE TABLE IF NOT EXISTS gamblers (
      id TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS wallets (
      gambler_id TEXT PRIMARY KEY,
      credits INTEGER NOT NULL DEFAULT 0,
      free_spins_used INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (gambler_id) REFERENCES gamblers(id)
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id TEXT PRIMARY KEY,
      gambler_id TEXT NOT NULL,
      tier TEXT NOT NULL,
      number TEXT NOT NULL,
      tier_credits INTEGER NOT NULL,
      free_spin INTEGER NOT NULL DEFAULT 0,
      checks TEXT NOT NULL,
      verdict TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (gambler_id) REFERENCES gamblers(id)
    );
    CREATE INDEX IF NOT EXISTS idx_attempts_created ON attempts(created_at);
    CREATE INDEX IF NOT EXISTS idx_attempts_gambler ON attempts(gambler_id);
  `);
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}