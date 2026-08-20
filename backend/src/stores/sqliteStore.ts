import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { env } from "node:process";
import type { AttemptRecord, LeaderRow, Store, TickerCounts, WalletRecord } from "../store.ts";

interface AttemptRow {
  id: string;
  gambler_id: string;
  tier: string;
  number: string;
  tier_credits: number;
  free_spin: number;
  checks: string;
  verdict: string;
  created_at: number;
}

export class SqliteStore implements Store {
  private db: Database.Database;

  constructor() {
    const path = resolve(env.DATA_DIR ?? "data", "theorem-casino.db");
    mkdirSync(dirname(path), { recursive: true });
    this.db = new Database(path);
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("foreign_keys = ON");
    this.db.pragma("busy_timeout = 5000");
    this.bootstrap();
  }

  private bootstrap(): void {
    this.db.exec(`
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

  getWallet(gamblerId: string): WalletRecord {
    const gambler = this.db
      .prepare("SELECT id FROM gamblers WHERE id = ?")
      .get(gamblerId) as { id: string } | undefined;
    if (!gambler) {
      this.db.prepare("INSERT INTO gamblers (id, created_at) VALUES (?, ?)").run(gamblerId, Date.now());
      this.db
        .prepare("INSERT INTO wallets (gambler_id, credits, free_spins_used) VALUES (?, ?, 0)")
        .run(gamblerId, 0);
    }
    const wallet = this.db
      .prepare("SELECT credits, free_spins_used FROM wallets WHERE gambler_id = ?")
      .get(gamblerId) as { credits: number; free_spins_used: number };
    return { credits: wallet.credits, freeSpinsUsed: wallet.free_spins_used };
  }

  recordAttempt(rec: AttemptRecord, cost: number): AttemptRecord {
    const tx = this.db.transaction(() => {
      this.db
        .prepare(
          "UPDATE wallets SET credits = credits - ?, free_spins_used = free_spins_used + ? WHERE gambler_id = ?",
        )
        .run(cost, rec.freeSpin ? 1 : 0, rec.gamblerId);
      this.db
        .prepare(
          `INSERT INTO attempts (id, gambler_id, tier, number, tier_credits, free_spin, checks, verdict, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          rec.id,
          rec.gamblerId,
          rec.tier,
          rec.number,
          rec.tierCredits,
          rec.freeSpin ? 1 : 0,
          rec.checks,
          rec.verdict,
          rec.createdAt,
        );
    });
    try {
      tx.immediate();
      return rec;
    } catch {
      const existing = this.getAttempt(rec.id);
      if (existing) return existing;
      throw new Error("SPIN CONFLICT: THE NUMBER WAS ALREADY GENERATED, OR WAS NOT. UNCLEAR.");
    }
  }

  getAttempt(id: string): AttemptRecord | null {
    const row = this.db.prepare("SELECT * FROM attempts WHERE id = ?").get(id) as
      | AttemptRow
      | undefined;
    if (!row) return null;
    return {
      id: row.id,
      gamblerId: row.gambler_id,
      tier: row.tier,
      number: row.number,
      tierCredits: row.tier_credits,
      freeSpin: row.free_spin === 1,
      checks: row.checks,
      verdict: row.verdict,
      createdAt: row.created_at,
    };
  }

  addCredits(gamblerId: string, amount: number): void {
    this.getWallet(gamblerId);
    this.db
      .prepare("UPDATE wallets SET credits = credits + ? WHERE gambler_id = ?")
      .run(amount, gamblerId);
  }

  ticker(): TickerCounts {
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const today = this.db
      .prepare("SELECT COUNT(*) AS n FROM attempts WHERE created_at >= ?")
      .get(dayStart.getTime()) as { n: number };
    const total = this.db.prepare("SELECT COUNT(*) AS n FROM attempts").get() as { n: number };
    const incinerated = this.db
      .prepare("SELECT COALESCE(SUM(tier_credits), 0) AS n FROM attempts WHERE free_spin = 0")
      .get() as { n: number };
    const biggest = this.db
      .prepare(
        "SELECT number FROM attempts WHERE number != '∞' ORDER BY LENGTH(number) DESC, number DESC LIMIT 1",
      )
      .get() as { number: string } | undefined;
    return {
      checkedToday: today.n,
      checkedAllTime: total.n,
      creditsIncinerated: incinerated.n,
      biggestNumber: biggest ? biggest.number : null,
    };
  }

  leaderboard(): LeaderRow[] {
    return this.db
      .prepare(
        `SELECT a.gambler_id AS gamblerId, COUNT(*) AS attempts, SUM(a.tier_credits) AS creditsSpent, MAX(a.created_at) AS lastAt
         FROM attempts a WHERE a.free_spin = 0
         GROUP BY a.gambler_id ORDER BY creditsSpent DESC LIMIT 10`,
      )
      .all() as LeaderRow[];
  }

  close(): void {
    this.db.close();
  }
}