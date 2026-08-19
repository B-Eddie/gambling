import { Hono } from "hono";
import { cors } from "hono/cors";
import { makeAttempt, getWallet, getAttempt, deposit, SpinError } from "./service.ts";
import { getDb } from "./db.ts";
import { copy } from "./copy.ts";
import { formatCredits, groupDigits } from "./lib/format.ts";

const app = new Hono();
app.use("*", cors());

app.get("/health", (c) => c.json({ status: "checking numbers" }));

app.post("/api/spin", async (c) => {
  const body = await c.req.json().catch(() => null);
  const spinId = body?.spinId;
  const gamblerId = body?.gamblerId;
  const tier = body?.tier;
  if (typeof spinId !== "string" || typeof gamblerId !== "string" || typeof tier !== "string") {
    return c.json({ error: "THE REQUEST WAS INCOMPLETE. THE NUMBER REMAINS UNGENERATED." }, 400);
  }
  try {
    const attempt = makeAttempt(spinId, gamblerId, tier);
    const wallet = getWallet(gamblerId);
    return c.json({
      attempt: {
        id: attempt.id,
        tier: attempt.tier,
        number: attempt.number,
        numberFormatted: groupDigits(attempt.number),
        freeSpin: attempt.freeSpin,
        freeSpinCopy: attempt.freeSpin
          ? copy.spin.freeSpin(wallet.freeSpinsUsed)
          : copy.spin.charged(formatCredits(attempt.tierCredits)),
        checks: attempt.checks,
        verdict: attempt.verdict,
        certificateUrl: `/cert/${attempt.id}`,
        createdAt: attempt.createdAt,
      },
      wallet: {
        credits: wallet.credits,
        freeSpinsUsed: wallet.freeSpinsUsed,
        freeSpinsTotal: wallet.freeSpinsTotal,
        freeSpinsCopy: copy.site.freeTrial,
        freeSpinsFootnote: copy.site.freeTrialFootnote,
      },
    });
  } catch (e) {
    if (e instanceof SpinError) {
      return c.json({ error: e.message }, e.status);
    }
    throw e;
  }
});

app.get("/api/wallet/:id", (c) => {
  const w = getWallet(c.req.param("id"));
  return c.json({
    wallet: {
      credits: w.credits,
      freeSpinsUsed: w.freeSpinsUsed,
      freeSpinsTotal: w.freeSpinsTotal,
      freeSpinsCopy: copy.site.freeTrial,
      freeSpinsFootnote: copy.site.freeTrialFootnote,
    },
  });
});

app.post("/api/checkout", async (c) => {
  const body = await c.req.json().catch(() => null);
  const gamblerId = body?.gamblerId;
  if (typeof gamblerId !== "string") {
    return c.json({ error: "THE CARD WAS NOT IMAGINARY ENOUGH." }, 400);
  }
  const result = deposit(gamblerId);
  const w = getWallet(gamblerId);
  return c.json({
    declined: result.declined,
    granted: result.granted,
    creditsGranted: result.credits,
    wallet: {
      credits: w.credits,
      freeSpinsUsed: w.freeSpinsUsed,
      freeSpinsTotal: w.freeSpinsTotal,
    },
  });
});

app.get("/api/attempts/:id", (c) => {
  const attempt = getAttempt(c.req.param("id"));
  if (!attempt) return c.json({ error: "THAT SPIN DOES NOT EXIST. OR IT NEVER HAPPENED." }, 404);
  return c.json({
    attempt: {
      id: attempt.id,
      tier: attempt.tier,
      number: attempt.number,
      numberFormatted: groupDigits(attempt.number),
      freeSpin: attempt.freeSpin,
      checks: attempt.checks,
      verdict: attempt.verdict,
      createdAt: attempt.createdAt,
    },
  });
});

app.get("/api/ticker", (c) => {
  const d = getDb();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const today = d
    .prepare("SELECT COUNT(*) AS n FROM attempts WHERE created_at >= ?")
    .get(dayStart.getTime()) as { n: number };
  const total = d
    .prepare("SELECT COUNT(*) AS n FROM attempts")
    .get() as { n: number };
  const incinerated = d
    .prepare("SELECT COALESCE(SUM(tier_credits), 0) AS n FROM attempts WHERE free_spin = 0")
    .get() as { n: number };
  const biggest = d
    .prepare(
      "SELECT number FROM attempts WHERE number != '∞' ORDER BY LENGTH(number) DESC, number DESC LIMIT 1",
    )
    .get() as { number: string } | undefined;
  return c.json({
    ticker: {
      wins: 0,
      winsCopy: copy.ticker.winsExplain,
      checkedToday: today.n,
      checkedAllTime: total.n,
      creditsIncinerated: incinerated.n,
      biggestNumber: biggest ? groupDigits(biggest.number) : "NONE YET",
    },
  });
});

app.get("/api/leaderboard", (c) => {
  const d = getDb();
  const rows = d
    .prepare(
      `SELECT a.gambler_id AS gamblerId, COUNT(*) AS attempts, SUM(a.tier_credits) AS creditsSpent, MAX(a.created_at) AS lastAt
       FROM attempts a WHERE a.free_spin = 0
       GROUP BY a.gambler_id ORDER BY creditsSpent DESC LIMIT 10`,
    )
    .all() as { gamblerId: string; attempts: number; creditsSpent: number; lastAt: number }[];
  return c.json({
    leaders: rows.map((r) => ({
      gamblerId: r.gamblerId,
      attempts: r.attempts,
      creditsSpent: r.creditsSpent,
      lastAt: r.lastAt,
    })),
  });
});

app.notFound((c) =>
  c.json({ error: "THAT PAGE DOES NOT EXIST. LIKE A WINNING NUMBER." }, 404),
);

export default app;