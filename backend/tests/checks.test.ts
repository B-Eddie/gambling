import { describe, expect, it } from "vitest";
import { runGoldbach, GOLDBACH_REAL_MAX_DIGITS } from "../src/checks/goldbach.ts";
import { runCollatz, COLLATZ_MAX_STEPS } from "../src/checks/collatz.ts";
import { mertens, runMertens, MERTENS_REAL_MAX } from "../src/checks/mertens.ts";
import { runOddPerfect } from "../src/checks/oddPerfect.ts";
import { runLychrel, LYCHREL_MAX_STEPS } from "../src/checks/lychrel.ts";
import { runAndrica } from "../src/checks/andrica.ts";
import { runAllChecks } from "../src/checks/registry.ts";
import { isPrime } from "../src/checks/millerRabin.ts";
import { INFINITY_STRING } from "../src/lib/numbers.ts";

describe("millerRabin", () => {
  it("identifies small primes", () => {
    expect(isPrime(2n)).toBe(true);
    expect(isPrime(3n)).toBe(true);
    expect(isPrime(97n)).toBe(true);
  });
  it("identifies composites", () => {
    expect(isPrime(1n)).toBe(false);
    expect(isPrime(0n)).toBe(false);
    expect(isPrime(4n)).toBe(false);
    expect(isPrime(100n)).toBe(false);
    expect(isPrime(561n)).toBe(false);
  });
  it("handles large primes deterministically", () => {
    const p = 2305843009213693951n;
    expect(isPrime(p)).toBe(true);
    expect(isPrime(p - 2n)).toBe(false);
  });
  it("handles numbers beyond the 64-bit witness bound", () => {
    const mersenne = 2n ** 521n - 1n;
    expect(isPrime(mersenne)).toBe(true);
    expect(isPrime(mersenne - 1n)).toBe(false);
  });
});

describe("goldbach", () => {
  it("verifies 4 = 2 + 2", () => {
    const r = runGoldbach("4");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("2 + 2");
  });
  it("verifies a known large even number", () => {
    const r = runGoldbach("10000000000000");
    expect(r.status).toBe("checked");
  });
  it("refuses odd numbers", () => {
    const r = runGoldbach("9999999999");
    expect(r.status).toBe("refused");
    expect(r.detail).toContain("ODD");
  });
  it("refuses numbers below 4", () => {
    expect(runGoldbach("2").status).toBe("refused");
  });
  it("goes ceremonial beyond the real-check digit cap", () => {
    const digits = GOLDBACH_REAL_MAX_DIGITS + 1;
    const n = "1" + "0".repeat(digits - 1);
    const r = runGoldbach(n);
    expect(r.status).toBe("ceremonial");
    expect(r.detail).toContain("UNIVERSE");
  });
});

describe("collatz", () => {
  it("returns 0 steps for 1", () => {
    const r = runCollatz("1");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("NOWHERE TO GO");
  });
  it("runs small numbers to 1", () => {
    const r = runCollatz("27");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("111 STEPS");
  });
  it("caps at the step limit", () => {
    const r = runCollatz("9999999999999999");
    expect(["checked", "capped"]).toContain(r.status);
    if (r.status === "capped") expect(r.detail).toContain("UNIVERSE");
  });
  it("handles 100-digit numbers within the cap", () => {
    const n = "9".repeat(100);
    const r = runCollatz(n);
    expect(["checked", "capped"]).toContain(r.status);
  });
  it("respects the constant", () => {
    expect(COLLATZ_MAX_STEPS).toBe(1_000_000n);
  });
});

describe("mertens", () => {
  it("matches known values", () => {
    expect(mertens(1)).toBe(1);
    expect(mertens(2)).toBe(0);
    expect(mertens(10)).toBe(-1);
    expect(mertens(100)).toBe(1);
  });
  it("reports a real bound check for 10-digit numbers", () => {
    const r = runMertens("9999999999");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("M(n) =");
    expect(r.meta?.boundHolds).toBe(true);
  });
  it("goes ceremonial beyond the real-check cap", () => {
    const r = runMertens("9".repeat(100));
    expect(r.status).toBe("ceremonial");
  });
  it("respects the constant", () => {
    expect(MERTENS_REAL_MAX).toBe(10n ** 10n);
  });
});

describe("odd-perfect", () => {
  it("dismisses even numbers", () => {
    const r = runOddPerfect("6");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("EVEN");
  });
  it("verifies 945 is not odd perfect", () => {
    const r = runOddPerfect("945");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("975");
    expect(r.detail).toContain("NOT AN ODD PERFECT NUMBER");
  });
  it("uses the size argument beyond 12 digits", () => {
    const r = runOddPerfect("99999999999999");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("10^1500");
  });
});

describe("lychrel", () => {
  it("finds the palindrome for 10", () => {
    const r = runLychrel("10");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("1 REVERSALS");
  });
  it("finds the palindrome for 1234", () => {
    const r = runLychrel("1234");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("1 REVERSALS");
  });
  it("caps the famous Lychrel candidate 196", () => {
    const r = runLychrel("196");
    expect(r.status).toBe("capped");
    expect(r.detail).toContain("196");
  });
  it("respects the constant", () => {
    expect(LYCHREL_MAX_STEPS).toBe(10_000);
  });
});

describe("andrica", () => {
  it("finds the next prime and holds", () => {
    const r = runAndrica("10");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("11");
    expect(r.detail).toContain("HOLDS");
  });
  it("runs for 100-digit numbers", () => {
    const r = runAndrica("9".repeat(100));
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("HOLDS");
  });
});

describe("registry", () => {
  it("runs all real checks on a 10-digit number", () => {
    const results = runAllChecks("7490194732");
    expect(results.map((r) => r.id)).toEqual([
      "goldbach",
      "collatz",
      "mertens",
      "odd-perfect",
      "lychrel",
      "andrica",
    ]);
    expect(results.every((r) => r.status === "checked")).toBe(true);
  });
  it("keeps real checks on 100-digit numbers, with honest ceremony where infeasible", () => {
    const results = runAllChecks("8".repeat(100));
    expect(results.length).toBe(6);
    expect(results.map((r) => r.id)).toEqual([
      "goldbach",
      "collatz",
      "mertens",
      "odd-perfect",
      "lychrel",
      "andrica",
    ]);
    expect(results[0].status).toBe("ceremonial");
    expect(results[2].status).toBe("ceremonial");
    expect(results[3].status).toBe("checked");
    expect(results[4].status).toBe("checked");
    expect(results[5].status).toBe("checked");
  });
  it("handles the infinite", () => {
    const results = runAllChecks(INFINITY_STRING);
    expect(results.length).toBe(6);
    expect(results[0].detail).toContain("UNAFFECTED");
    expect(results.every((r) => r.status === "refused" || r.status === "ceremonial")).toBe(true);
  });
  it("never returns a win", () => {
    for (let i = 0; i < 20; i++) {
      const results = runAllChecks(String(2 * (1000 + i)));
      for (const r of results) {
        expect(r.detail).not.toMatch(/WINNER|JACKPOT|DISPROVEN THE/i);
      }
    }
  });
});