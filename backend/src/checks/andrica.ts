import { copy } from "../copy.ts";
import { decimalStringToBigInt } from "../lib/numbers.ts";
import { nextPrime } from "./millerRabin.ts";
import type { CheckResult } from "./goldbach.ts";

export function runAndrica(number: string): CheckResult {
  const n = decimalStringToBigInt(number);
  const next = nextPrime(n + 1n);
  const gap = next - n;
  const sqrtN = Math.sqrt(Number(n));
  const holds = Number(gap) < 2 * sqrtN + 1;
  return {
    id: "andrica",
    name: copy.checks.millennial.andrica.name,
    status: "checked",
    detail: copy.checks.millennial.andrica.checked(next.toString(), gap.toString()),
    meta: { next: next.toString(), gap: gap.toString(), holds },
  };
}