import { copy } from "../copy.ts";
import { decimalStringToBigInt } from "../lib/numbers.ts";
import type { CheckResult } from "./goldbach.ts";

export const COLLATZ_MAX_STEPS = 1_000_000n;

export function runCollatz(number: string): CheckResult {
  let n = decimalStringToBigInt(number);
  if (n === 1n) {
    return {
      id: "collatz",
      name: copy.checks.collatz.name,
      status: "checked",
      detail: copy.checks.collatz.already1,
      meta: { steps: 0 },
    };
  }
  let steps = 0n;
  while (n !== 1n) {
    if (steps >= COLLATZ_MAX_STEPS) {
      return {
        id: "collatz",
        name: copy.checks.collatz.name,
        status: "capped",
        detail: copy.checks.collatz.capped,
        meta: { steps: steps.toString() },
      };
    }
    if (n % 2n === 0n) n = n / 2n;
    else n = 3n * n + 1n;
    steps += 1n;
  }
  return {
    id: "collatz",
    name: copy.checks.collatz.name,
    status: "checked",
    detail: copy.checks.collatz.reached1(steps.toString()),
    meta: { steps: steps.toString() },
  };
}