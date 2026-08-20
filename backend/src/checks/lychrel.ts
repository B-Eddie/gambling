import { copy } from "../copy.ts";
import type { CheckResult } from "./goldbach.ts";

export const LYCHREL_MAX_STEPS = 10_000;

function reverse(s: string): string {
  return s.split("").reverse().join("");
}

function addStrings(a: string, b: string): string {
  let carry = 0;
  const out: string[] = [];
  let i = a.length - 1;
  let j = b.length - 1;
  while (i >= 0 || j >= 0 || carry > 0) {
    const d = (i >= 0 ? a.charCodeAt(i) - 48 : 0) + (j >= 0 ? b.charCodeAt(j) - 48 : 0) + carry;
    out.push(String(d % 10));
    carry = d >= 10 ? 1 : 0;
    i--;
    j--;
  }
  return out.reverse().join("");
}

export function runLychrel(number: string): CheckResult {
  let s = number;
  let k = 0;
  while (k < LYCHREL_MAX_STEPS) {
    if (s === reverse(s)) {
      return {
        id: "lychrel",
        name: copy.checks.millennial.lychrel.name,
        status: "checked",
        detail: copy.checks.millennial.lychrel.reached(k.toString()),
        meta: { steps: k },
      };
    }
    s = addStrings(s, reverse(s));
    k++;
  }
  return {
    id: "lychrel",
    name: copy.checks.millennial.lychrel.name,
    status: "capped",
    detail: copy.checks.millennial.lychrel.capped(k.toString()),
    meta: { steps: k },
  };
}