import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import app from "../src/index.ts";
import { closeDb } from "../src/db.ts";

let dataDir: string;

beforeAll(() => {
  dataDir = mkdtempSync(join(tmpdir(), "tc-test-"));
  process.env.DATA_DIR = dataDir;
});

afterAll(() => {
  closeDb();
  rmSync(dataDir, { recursive: true, force: true });
});

beforeEach(() => {
  closeDb();
  rmSync(dataDir, { recursive: true, force: true });
  import("node:fs").then(() => {});
});

async function spin(body: unknown) {
  const res = await app.request("/api/spin", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json()) as Record<string, any> };
}

async function wallet(id: string) {
  const res = await app.request(`/api/wallet/${id}`);
  return (await res.json()) as Record<string, any>;
}

describe("spin flow", { timeout: 60_000 }, () => {
  it("grants 5 free spins before charging", async () => {
    let used = 0;
    for (let i = 0; i < 5; i++) {
      const r = await spin({ spinId: `f${i}`, gamblerId: "g1", tier: "ten" });
      expect(r.status).toBe(200);
      expect(r.json.attempt.freeSpin).toBe(true);
      used++;
    }
    const w = await wallet("g1");
    expect(w.wallet.freeSpinsUsed).toBe(5);
    expect(w.wallet.credits).toBe(0);
  });

  it("charges credits after the free trial", async () => {
    for (let i = 0; i < 5; i++) {
      await spin({ spinId: `p${i}`, gamblerId: "g2", tier: "ten" });
    }
    const res = await app.request("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gamblerId: "g2" }),
    });
    expect(res.status).toBe(200);
    const r = await spin({ spinId: "paid1", gamblerId: "g2", tier: "ten" });
    expect(r.status).toBe(200);
    expect(r.json.attempt.freeSpin).toBe(false);
    expect(r.json.attempt.freeSpinCopy).toContain("CHARGED 1 CREDITS");
    const w = await wallet("g2");
    expect(w.wallet.credits).toBe(99);
  });

  it("rejects spins with insufficient credits", async () => {
    for (let i = 0; i < 5; i++) {
      await spin({ spinId: `n${i}`, gamblerId: "g3", tier: "ten" });
    }
    const r = await spin({ spinId: "nope", gamblerId: "g3", tier: "hundred" });
    expect(r.status).toBe(402);
    expect(r.json.error).toContain("INSUFFICIENT");
  });

  it("is idempotent: same spin_id returns the same attempt without double-charging", async () => {
    for (let i = 0; i < 5; i++) {
      await spin({ spinId: `i${i}`, gamblerId: "g4", tier: "ten" });
    }
    await app.request("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gamblerId: "g4" }),
    });
    const a = await spin({ spinId: "dup1", gamblerId: "g4", tier: "ten" });
    const b = await spin({ spinId: "dup1", gamblerId: "g4", tier: "ten" });
    expect(a.json.attempt.id).toBe(b.json.attempt.id);
    expect(a.json.attempt.number).toBe(b.json.attempt.number);
    const w = await wallet("g4");
    expect(w.wallet.credits).toBe(99);
  });

  it("rejects unknown tiers", async () => {
    const r = await spin({ spinId: "bad", gamblerId: "g5", tier: "hexadecimal" });
    expect(r.status).toBe(400);
  });

  it("rejects malformed bodies", async () => {
    const res = await app.request("/api/spin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    expect(res.status).toBe(400);
  });

  it("serves jackpot tier as ∞ without charging a number", async () => {
    const r = await spin({ spinId: "j1", gamblerId: "g6", tier: "infinity" });
    expect(r.status).toBe(200);
    expect(r.json.attempt.number).toBe("∞");
    expect(r.json.attempt.verdict).toContain("JACKPOT");
    expect(r.json.attempt.freeSpin).toBe(true);
  });

  it("stores and serves attempts by id", async () => {
    await spin({ spinId: "lookup1", gamblerId: "g7", tier: "ten" });
    const res = await app.request("/api/attempts/lookup1");
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, any>;
    expect(body.attempt.number.length).toBe(10);
    const missing = await app.request("/api/attempts/never");
    expect(missing.status).toBe(404);
  });

  it("returns the ticker", async () => {
    await spin({ spinId: "t1", gamblerId: "g8", tier: "ten" });
    const res = await app.request("/api/ticker");
    const body = (await res.json()) as Record<string, any>;
    expect(body.ticker.wins).toBe(0);
    expect(body.ticker.checkedToday).toBe(1);
    expect(body.ticker.biggestNumber).toBeDefined();
  });

  it("returns a leaderboard of losers", async () => {
    await spin({ spinId: "l1", gamblerId: "g9", tier: "ten" });
    const res = await app.request("/api/leaderboard");
    const body = (await res.json()) as Record<string, any>;
    expect(Array.isArray(body.leaders)).toBe(true);
  });

  it("grants credits via the fake checkout", async () => {
    const res = await app.request("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gamblerId: "g10" }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, any>;
    expect(body.declined).toContain("DECLINED");
    expect(body.granted).toContain("GRANTED");
    expect(body.wallet.credits).toBe(100);
  });
});