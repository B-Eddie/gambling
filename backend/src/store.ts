export interface WalletRecord {
  credits: number;
  freeSpinsUsed: number;
}

export interface AttemptRecord {
  id: string;
  gamblerId: string;
  tier: string;
  number: string;
  tierCredits: number;
  freeSpin: boolean;
  checks: string;
  verdict: string;
  createdAt: number;
}

export interface TickerCounts {
  checkedToday: number;
  checkedAllTime: number;
  creditsIncinerated: number;
  biggestNumber: string | null;
}

export interface LeaderRow {
  gamblerId: string;
  attempts: number;
  creditsSpent: number;
  lastAt: number;
}

export interface Store {
  getWallet(gamblerId: string): WalletRecord;
  recordAttempt(rec: AttemptRecord, cost: number): AttemptRecord;
  getAttempt(id: string): AttemptRecord | null;
  addCredits(gamblerId: string, amount: number): void;
  ticker(): TickerCounts;
  leaderboard(): LeaderRow[];
  close(): void;
}