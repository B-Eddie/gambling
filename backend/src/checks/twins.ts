import { copy } from "../copy.ts";
import { decimalStringToBigInt } from "../lib/numbers.ts";
import { isPrime } from "./millerRabin.ts";
import type { CheckResult } from "./goldbach.ts";

export function runTwins(number: string): CheckResult {
  const n = decimalStringToBigInt(number);
  const a = n - 2n;
  const b = n;
  const c = n + 2n;
  const aPrime = a > 1n && isPrime(a);
  const bPrime = b > 1n && isPrime(b);
  const cPrime = c > 1n && isPrime(c);
  if (aPrime && bPrime) {
    return {
      id: "twins",
      name: copy.checks.twins.name,
      status: "checked",
      detail: copy.checks.twins.found,
      meta: { a: a.toString(), b: b.toString() },
    };
  }
  if (bPrime && cPrime) {
    return {
      id: "twins",
      name: copy.checks.twins.name,
      status: "checked",
      detail: copy.checks.twins.found,
      meta: { a: b.toString(), b: c.toString() },
    };
  }
  return {
    id: "twins",
    name: copy.checks.twins.name,
    status: "checked",
    detail: copy.checks.twins.notFound,
    meta: { a: a.toString(), b: b.toString(), c: c.toString(), aPrime, bPrime, cPrime },
  };
}