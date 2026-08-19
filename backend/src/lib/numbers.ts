import { randomInt } from "node:crypto";

export function randomDecimalString(digits: number): string {
  let s = String(randomInt(1, 10));
  for (let i = 1; i < digits; i++) s += String(randomInt(0, 10));
  return s;
}

export function decimalStringToBigInt(s: string): bigint {
  return BigInt(s);
}

export function bigIntToDecimalString(n: bigint): string {
  return n.toString();
}

export function digitCount(s: string): number {
  return s.length;
}

export function isBigIntSafeDecimal(s: string): boolean {
  const max = BigInt(Number.MAX_SAFE_INTEGER);
  try {
    return BigInt(s) <= max;
  } catch {
    return false;
  }
}

export const INFINITY_STRING = "∞";