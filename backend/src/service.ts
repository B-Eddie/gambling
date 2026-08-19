import { getDb, FREE_SPINS, DEPOSIT_CREDITS } from "./db.ts";
import { runAllChecks } from "./checks/registry.ts";
import { getTier, type TierId } from "./tiers.ts";
import { randomDecimalString, INFINITY_STRING } from "./lib/numbers.ts";
import { copy } from "./copy.ts";

export interface CheckOutcome {
  id: string;
  name: string;
  status: string;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}

export interface Attempt {
  id: string;
  gamblerId: string;
  tier: TierId;
  number: string;
  tierCredits: number;
  freeSpin: boolean;
  checks: CheckOutcome[];
  verdict: string;
  createdAt: number;
}

export function generateNumber(tierId: TierId): string {
  if (tierId === "infinity") return INFINITY_STRING;
  const tier = getTier(tierId);
  if (!tier || tier.digits === null) throw new Error(`bad tier: ${tierId}`);
  return randomDecimalString(tier.digits);
}

function composeVerdict(tierId: TierId, checks: CheckOutcome[]): string {
  if (tierId === "infinity") {
    return [
      copy.spin.infinityBanner,
      "THE NUMBER WAS ∞. IT WAS NOT GENERATED. IT HAS ALWAYS BEEN THERE. IT REMAINS THERE.",
      ...checks.map((c) => `${c.name}: ${c.detail}`),
    ].join("\n");
  }
  const lines = checks.map((c) => `${c.name}: ${c.detail}`);
  return [copy.spin.winningBanner, ...lines].join("\n");
}

function findGambler(gamblerId: string) {
  const d = getDb();
  const gambler = d
    .prepare("SELECT id FROM gamblers WHERE id = ?")
    .get(gamblerId) as { id: string } | undefined;
  if (!gambler) {
    d.prepare("INSERT INTO gamblers (id, created_at) VALUES (?, ?)").run(gamblerId, Date.now());
    d.prepare("INSERT INTO wallets (gambler_id, credits, free_spins_used) VALUES (?, ?, 0)").run(
      gamblerId,
      0,
    );
  }
  const wallet = d
    .prepare("SELECT credits, free_spins_used FROM wallets WHERE gambler_id = ?")
    .get(gamblerId) as { credits: number; free_spins_used: number };
  return wallet;
}

export function getWallet(gamblerId: string): {
  credits: number;
  freeSpinsUsed: number;
  freeSpinsTotal: number;
} {
  const w = findGambler(gamblerId);
  return { credits: w.credits, freeSpinsUsed: w.free_spins_used, freeSpinsTotal: FREE_SPINS };
}

export function makeAttempt(
  spinId: string,
  gamblerId: string,
  tierId: string,
): Attempt {
  const d = getDb();
  const existing = d
    .prepare("SELECT * FROM attempts WHERE id = ?")
    .get(spinId) as AttemptRow | undefined;
  if (existing) return rowToAttempt(existing);

  const tier = getTier(tierId);
  if (!tier) throw new SpinError(400, copy.errors.tierNotFound);

  const wallet = findGambler(gamblerId);
  const freeSpin = wallet.free_spins_used < FREE_SPINS;
  const cost = freeSpin ? 0 : tier.price;
  if (wallet.credits < cost) {
    throw new SpinError(402, copy.spin.noFunds);
  }

  const number = generateNumber(tier.id);
  const checks = runAllChecks(number);
  const verdict = composeVerdict(tier.id, checks);

  const now = Date.now();
  const tx = d.transaction(() => {
    d.prepare(
      "UPDATE wallets SET credits = credits - ?, free_spins_used = free_spins_used + ? WHERE gambler_id = ?",
    ).run(cost, freeSpin ? 1 : 0, gamblerId);
    d.prepare(
      `INSERT INTO attempts (id, gambler_id, tier, number, tier_credits, free_spin, checks, verdict, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      spinId,
      gamblerId,
      tier.id,
      number,
      tier.price,
      freeSpin ? 1 : 0,
      JSON.stringify(checks),
      verdict,
      now,
    );
  });
  tx.immediate();

  const attempt: Attempt = {
    id: spinId,
    gamblerId,
    tier: tier.id,
    number,
    tierCredits: tier.price,
    freeSpin,
    checks,
    verdict,
    createdAt: now,
  };
  return attempt;
}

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

function rowToAttempt(r: AttemptRow): Attempt {
  return {
    id: r.id,
    gamblerId: r.gambler_id,
    tier: r.tier as TierId,
    number: r.number,
    tierCredits: r.tier_credits,
    freeSpin: r.free_spin === 1,
    checks: JSON.parse(r.checks),
    verdict: r.verdict,
    createdAt: r.created_at,
  };
}

export function getAttempt(id: string): Attempt | null {
  const r = getDb().prepare("SELECT * FROM attempts WHERE id = ?").get(id) as
    | AttemptRow
    | undefined;
  return r ? rowToAttempt(r) : null;
}

export function deposit(gamblerId: string): { declined: string; granted: string; credits: number } {
  findGambler(gamblerId);
  getDb()
    .prepare("UPDATE wallets SET credits = credits + ? WHERE gambler_id = ?")
    .run(DEPOSIT_CREDITS, gamblerId);
  return {
    declined: copy.deposit.declined,
    granted: copy.deposit.granted,
    credits: DEPOSIT_CREDITS,
  };
}

export class SpinError extends Error {
  status: 400 | 402;
  constructor(status: 400 | 402, message: string) {
    super(message);
    this.status = status;
  }
}