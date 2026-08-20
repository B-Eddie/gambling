import { Hono } from "hono";
import { cors } from "hono/cors";
import { makeAttempt, getWallet, getAttempt, deposit, SpinError } from "./service.ts";
import { getStore } from "./db.ts";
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
    const attempt = await makeAttempt(spinId, gamblerId, tier);
    const wallet = await getWallet(gamblerId);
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

app.get("/api/wallet/:id", async (c) => {
  const w = await getWallet(c.req.param("id"));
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
  const result = await deposit(gamblerId);
  const w = await getWallet(gamblerId);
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

app.get("/api/attempts/:id", async (c) => {
  const attempt = await getAttempt(c.req.param("id"));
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

app.get("/api/ticker", async (c) => {
  const t = await getStore().then((s) => s.ticker());
  return c.json({
    ticker: {
      wins: 0,
      winsCopy: copy.ticker.winsExplain,
      checkedToday: t.checkedToday,
      checkedAllTime: t.checkedAllTime,
      creditsIncinerated: t.creditsIncinerated,
      biggestNumber: t.biggestNumber ? groupDigits(t.biggestNumber) : "NONE YET",
    },
  });
});

app.get("/api/leaderboard", async (c) => {
  const rows = await getStore().then((s) => s.leaderboard());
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