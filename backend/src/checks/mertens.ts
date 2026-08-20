import { copy } from "../copy.ts";
import { decimalStringToBigInt, digitCount } from "../lib/numbers.ts";
import type { CheckResult } from "./goldbach.ts";

function sieveMu(limit: number): Int8Array {
  const mu = new Int8Array(limit + 1);
  if (limit >= 1) mu[1] = 1;
  const primes: number[] = [];
  const lp = new Int32Array(limit + 1);
  for (let i = 2; i <= limit; i++) {
    if (lp[i] === 0) {
      lp[i] = i;
      primes.push(i);
      mu[i] = -1;
    }
    for (const p of primes) {
      const v = i * p;
      if (v > limit) break;
      if (p > lp[i]) break;
      lp[v] = p;
      if (p === lp[i]) {
        mu[v] = 0;
        break;
      }
      mu[v] = -mu[i];
    }
  }
  return mu;
}

export function mertens(n: number): number {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  const limit = Math.floor(Math.pow(n, 2 / 3));
  const mu = sieveMu(Math.max(limit, 1));
  const prefix = new Float64Array(limit + 1);
  for (let i = 1; i <= limit; i++) {
    prefix[i] = prefix[i - 1] + mu[i];
  }
  const memo = new Map<number, number>();
  function rec(x: number): number {
    if (x <= limit) return prefix[x];
    const cached = memo.get(x);
    if (cached !== undefined) return cached;
    let res = 1;
    let k = 2;
    while (k <= x) {
      const q = Math.floor(x / k);
      const next = Math.floor(x / q);
      res -= rec(q) * (next - k + 1);
      k = next + 1;
    }
    memo.set(x, res);
    return res;
  }
  return rec(n);
}

export const MERTENS_REAL_MAX = 10n ** 10n;

export function runMertens(number: string): CheckResult {
  const n = decimalStringToBigInt(number);
  const digits = digitCount(number);
  if (n > MERTENS_REAL_MAX) {
    return {
      id: "mertens",
      name: copy.checks.millennial.mertens.name,
      status: "ceremonial",
      detail: copy.checks.millennial.mertens.ceremonial(digits),
      meta: { mertens: null, digits },
    };
  }
  const m = mertens(Number(n));
  const boundHolds = Math.abs(m) <= Math.sqrt(Number(n));
  return {
    id: "mertens",
    name: copy.checks.millennial.mertens.name,
    status: "checked",
    detail: copy.checks.millennial.mertens.checked(m.toString(), boundHolds),
    meta: { mertens: m, boundHolds },
  };
}