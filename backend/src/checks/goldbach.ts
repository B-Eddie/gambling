import { copy } from "../copy.ts";
import { isPrime } from "./millerRabin.ts";
import { decimalStringToBigInt, digitCount } from "../lib/numbers.ts";

export interface CheckResult {
  id: string;
  name: string;
  status: "checked" | "refused" | "ceremonial" | "capped" | "suspicious";
  detail: string;
  meta?: Record<string, string | number | boolean | null>;
}

export const GOLDBACH_REAL_MAX_DIGITS = 14;

export function runGoldbach(number: string): CheckResult {
  const n = decimalStringToBigInt(number);
  if (n % 2n === 1n) {
    return {
      id: "goldbach",
      name: copy.checks.goldbach.name,
      status: "refused",
      detail: copy.checks.goldbach.refused,
      meta: { odd: true },
    };
  }
  if (n < 4n) {
    return {
      id: "goldbach",
      name: copy.checks.goldbach.name,
      status: "refused",
      detail: "THE NUMBER IS TOO SMALL TO BE A COUNTEREXAMPLE. MOST NUMBERS ARE.",
      meta: { tooSmall: true },
    };
  }
  if (digitCount(number) > GOLDBACH_REAL_MAX_DIGITS) {
    return {
      id: "goldbach",
      name: copy.checks.goldbach.name,
      status: "ceremonial",
      detail: copy.checks.goldbach.ceremonial(digitCount(number)),
      meta: { digits: digitCount(number) },
    };
  }
  const maxPairs = 10_000;
  let candidate = 2n;
  let pairs = 0;
  while (pairs < maxPairs) {
    if (isPrime(candidate)) {
      const q = n - candidate;
      if (q > 1n && isPrime(q)) {
        return {
          id: "goldbach",
          name: copy.checks.goldbach.name,
          status: "checked",
          detail: copy.checks.goldbach.checked(candidate.toString(), q.toString()),
          meta: { p: candidate.toString(), q: q.toString(), pairs: pairs + 1 },
        };
      }
      pairs++;
    }
    candidate += 1n;
  }
  return {
    id: "goldbach",
    name: copy.checks.goldbach.name,
    status: "suspicious",
    detail: copy.checks.goldbach.noPair,
    meta: { pairs },
  };
}