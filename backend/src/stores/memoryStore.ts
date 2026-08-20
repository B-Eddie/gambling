import type { AttemptRecord, LeaderRow, Store, TickerCounts, WalletRecord } from "../store.ts";

export class MemoryStore implements Store {
  private wallets = new Map<string, WalletRecord>();
  private attempts = new Map<string, AttemptRecord>();

  getWallet(gamblerId: string): WalletRecord {
    let w = this.wallets.get(gamblerId);
    if (!w) {
      w = { credits: 0, freeSpinsUsed: 0 };
      this.wallets.set(gamblerId, w);
    }
    return w;
  }

  recordAttempt(rec: AttemptRecord, cost: number): AttemptRecord {
    const existing = this.attempts.get(rec.id);
    if (existing) return existing;
    const w = this.getWallet(rec.gamblerId);
    w.credits -= cost;
    if (rec.freeSpin) w.freeSpinsUsed += 1;
    this.attempts.set(rec.id, rec);
    return rec;
  }

  getAttempt(id: string): AttemptRecord | null {
    return this.attempts.get(id) ?? null;
  }

  addCredits(gamblerId: string, amount: number): void {
    this.getWallet(gamblerId).credits += amount;
  }

  ticker(): TickerCounts {
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    let checkedToday = 0;
    let checkedAllTime = 0;
    let creditsIncinerated = 0;
    let biggest: string | null = null;
    for (const a of this.attempts.values()) {
      checkedAllTime++;
      if (a.createdAt >= dayStart.getTime()) checkedToday++;
      if (!a.freeSpin) creditsIncinerated += a.tierCredits;
      if (a.number !== "∞" && (biggest === null || biggerThan(a.number, biggest))) {
        biggest = a.number;
      }
    }
    return { checkedToday, checkedAllTime, creditsIncinerated, biggestNumber: biggest };
  }

  leaderboard(): LeaderRow[] {
    const byGambler = new Map<string, { attempts: number; creditsSpent: number; lastAt: number }>();
    for (const a of this.attempts.values()) {
      if (a.freeSpin) continue;
      const entry = byGambler.get(a.gamblerId) ?? { attempts: 0, creditsSpent: 0, lastAt: 0 };
      entry.attempts++;
      entry.creditsSpent += a.tierCredits;
      entry.lastAt = Math.max(entry.lastAt, a.createdAt);
      byGambler.set(a.gamblerId, entry);
    }
    return [...byGambler.entries()]
      .map(([gamblerId, e]) => ({ gamblerId, ...e }))
      .sort((a, b) => b.creditsSpent - a.creditsSpent)
      .slice(0, 10);
  }

  close(): void {
    this.wallets.clear();
    this.attempts.clear();
  }
}

function biggerThan(a: string, b: string): boolean {
  return a.length > b.length || (a.length === b.length && a > b);
}