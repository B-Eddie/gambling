import { getStore, FREE_SPINS, DEPOSIT_CREDITS } from "./db.ts";
import { runAllChecks } from "./checks/registry.ts";
import { getTier, type TierId } from "./tiers.ts";
import { randomDecimalString, INFINITY_STRING } from "./lib/numbers.ts";
import { copy } from "./copy.ts";
import type { AttemptRecord } from "./store.ts";

export interface CheckOutcome {
  id: string;
  name: string;
  status: string;
  detail: string;
  meta?: Record<string, string | number | boolean | null>;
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

export async function getWallet(gamblerId: string): Promise<{
  credits: number;
  freeSpinsUsed: number;
  freeSpinsTotal: number;
}> {
  const w = await getStore().then((s) => s.getWallet(gamblerId));
  return { credits: w.credits, freeSpinsUsed: w.freeSpinsUsed, freeSpinsTotal: FREE_SPINS };
}

export async function makeAttempt(
  spinId: string,
  gamblerId: string,
  tierId: string,
): Promise<Attempt> {
  const store = await getStore();
  const existing = store.getAttempt(spinId);
  if (existing) return rowToAttempt(existing);

  const tier = getTier(tierId);
  if (!tier) throw new SpinError(400, copy.errors.tierNotFound);

  const wallet = store.getWallet(gamblerId);
  const freeSpin = wallet.freeSpinsUsed < FREE_SPINS;
  const cost = freeSpin ? 0 : tier.price;
  if (wallet.credits < cost) {
    throw new SpinError(402, copy.spin.noFunds);
  }

  const number = generateNumber(tier.id);
  const checks = runAllChecks(number);
  const verdict = composeVerdict(tier.id, checks);

  const saved = store.recordAttempt(
    {
      id: spinId,
      gamblerId,
      tier: tier.id,
      number,
      tierCredits: tier.price,
      freeSpin,
      checks: JSON.stringify(checks),
      verdict,
      createdAt: Date.now(),
    },
    cost,
  );
  return rowToAttempt(saved);
}

function rowToAttempt(r: AttemptRecord): Attempt {
  return {
    id: r.id,
    gamblerId: r.gamblerId,
    tier: r.tier as TierId,
    number: r.number,
    tierCredits: r.tierCredits,
    freeSpin: r.freeSpin,
    checks: JSON.parse(r.checks),
    verdict: r.verdict,
    createdAt: r.createdAt,
  };
}

export async function getAttempt(id: string): Promise<Attempt | null> {
  const r = await getStore().then((s) => s.getAttempt(id));
  return r ? rowToAttempt(r) : null;
}

export async function deposit(gamblerId: string): Promise<{
  declined: string;
  granted: string;
  credits: number;
}> {
  await getStore().then((s) => s.addCredits(gamblerId, DEPOSIT_CREDITS));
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