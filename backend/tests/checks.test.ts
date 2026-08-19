import { describe, expect, it } from "vitest";
import { runGoldbach, GOLDBACH_REAL_MAX_DIGITS } from "../src/checks/goldbach.ts";
import { runCollatz, COLLATZ_MAX_STEPS } from "../src/checks/collatz.ts";
import { runTwins } from "../src/checks/twins.ts";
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

describe("twins", () => {
  it("detects a twin prime pair", () => {
    const r = runTwins("101");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("INFINITELY MANY");
  });
  it("reports non-twins", () => {
    const r = runTwins("100");
    expect(r.status).toBe("checked");
    expect(r.detail).toContain("SURVIVES");
  });
});

describe("registry", () => {
  it("runs all real checks on a 10-digit number", () => {
    const results = runAllChecks("7490194732");
    expect(results.map((r) => r.id)).toEqual(["goldbach", "collatz", "twins"]);
    expect(results[0].status).toBe("checked");
  });
  it("adds millennial ceremony for huge numbers", () => {
    const results = runAllChecks("9".repeat(100));
    const ids = results.map((r) => r.id);
    expect(ids).toContain("p-vs-np");
    expect(ids).toContain("navier-stokes");
    expect(results.length).toBe(3 + 7);
  });
  it("handles the infinite", () => {
    const results = runAllChecks(INFINITY_STRING);
    expect(results.length).toBe(3);
    expect(results[0].detail).toContain("UNAFFECTED");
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