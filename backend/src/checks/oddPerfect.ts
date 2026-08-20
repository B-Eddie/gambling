import { copy } from "../copy.ts";
import { decimalStringToBigInt, digitCount } from "../lib/numbers.ts";
import { trialDivide, properDivisorSum } from "./arith.ts";
import type { CheckResult } from "./goldbach.ts";

export const ODD_PERFECT_REAL_MAX_DIGITS = 12;

export function runOddPerfect(number: string): CheckResult {
  const n = decimalStringToBigInt(number);
  if (n % 2n === 0n) {
    return {
      id: "odd-perfect",
      name: copy.checks.millennial.oddPerfect.name,
      status: "checked",
      detail: copy.checks.millennial.oddPerfect.even,
      meta: { even: true },
    };
  }
  const digits = digitCount(number);
  if (digits > ODD_PERFECT_REAL_MAX_DIGITS) {
    return {
      id: "odd-perfect",
      name: copy.checks.millennial.oddPerfect.name,
      status: "checked",
      detail: copy.checks.millennial.oddPerfect.tooSmall,
      meta: { digits },
    };
  }
  const f = trialDivide(n, 10n ** 6n);
  const sum = properDivisorSum(f);
  const isPerfect = sum === n;
  return {
    id: "odd-perfect",
    name: copy.checks.millennial.oddPerfect.name,
    status: "checked",
    detail: isPerfect
      ? copy.checks.millennial.oddPerfect.found(sum.toString())
      : copy.checks.millennial.oddPerfect.notPerfect(sum.toString()),
    meta: { divisorSum: sum.toString(), oddPerfect: isPerfect },
  };
}