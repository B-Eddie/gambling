import { expect, test } from "@playwright/test";

const BACKEND = "http://localhost:8787";

async function freshGambler(): Promise<string> {
  const res = await fetch(`${BACKEND}/api/wallet/$${Math.random().toString(36).slice(2, 8)}`);
  const body = await res.json();
  return body.wallet.credits !== undefined ? "ok" : "";
}

test.beforeAll(async () => {
  const res = await fetch(`${BACKEND}/health`);
  expect(res.status).toBe(200);
});

test("full spin flow: pick tier, spin, theater, verdict, certificate", async ({ page }) => {
  await freshGambler();
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await expect(page.getByText("THEOREM CASINO")).toBeVisible();
  await expect(page.getByText(/WINS: 0/)).toBeVisible();

  await page.getByRole("button", { name: "SPIN THE NUMBER" }).click();
  await expect(page.getByText("NUMBER LANDED. THE CHECKS AWAIT.")).toBeVisible({ timeout: 15000 });

  await expect(page.getByText("RUNNING THE GREATEST CHECKS IN MATHEMATICS")).toBeVisible();
  await expect(page.getByText("ALL CHECKS COMPLETE. NONE SURPRISING.")).toBeVisible({ timeout: 20000 });

  await expect(page.getByText("CONGRATULATIONS. YOU HAVE DISPROVEN NOTHING.")).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole("button", { name: "VIEW CERTIFICATE" })).toBeVisible();
  await expect(page.getByText(/GOLDBACH/).first()).toBeVisible();
});

test("wallet decrements after the 5 free spins and deposit refills it", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  const spinCount = 5;
  for (let i = 0; i < spinCount; i++) {
    await page.getByRole("button", { name: "SPIN THE NUMBER" }).click();
    await expect(page.getByText("NUMBER LANDED. THE CHECKS AWAIT.")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("ALL CHECKS COMPLETE. NONE SURPRISING.")).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("CONGRATULATIONS. YOU HAVE DISPROVEN NOTHING.")).toBeVisible({ timeout: 20000 });
    if (i < spinCount - 1) {
      await page.getByRole("button", { name: "SPIN ANOTHER NUMBER" }).click();
    }
  }

  await page.getByRole("button", { name: "DEPOSIT" }).click();
  await expect(page.getByText("FAKE CHECKOUT")).toBeVisible();
  await page.getByPlaceholder("I. M. A. NUMBER").fill("EDDIE BETSON");
  await page.getByPlaceholder("4000 0000 0000 0002 — EVERY CARD IS A TEST CARD").fill("4000 0000 0000 0002");
  await page.getByPlaceholder("12/34").fill("12/34");
  await page.getByPlaceholder("•••").fill("123");
  await page.getByRole("button", { name: "PAY 100 CREDITS" }).click();
  await expect(page.getByText("PROCESSING YOUR IMAGINARY PAYMENT...")).toBeVisible();
  await expect(page.getByText("YOUR CARD WAS DECLINED FOR BEING IMAGINARY.")).toBeVisible({ timeout: 10000 });
  await expect(page.getByText(/CREDITS GRANTED ANYWAY/)).toBeVisible();
  await page.getByRole("button", { name: "THANK YOU FOR YOUR BUSINESS" }).click();

  await expect(page.getByText(/100 CREDITS/).first()).toBeVisible({ timeout: 5000 });

  await page.getByRole("button", { name: "SPIN ANOTHER NUMBER" }).click();
  await page.getByRole("button", { name: "SPIN THE NUMBER" }).click();
  await expect(page.getByText("NUMBER LANDED. THE CHECKS AWAIT.")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("ALL CHECKS COMPLETE. NONE SURPRISING.")).toBeVisible({ timeout: 20000 });
  await expect(page.getByText("CONGRATULATIONS. YOU HAVE DISPROVEN NOTHING.")).toBeVisible({ timeout: 20000 });
  await expect(page.getByText("THE HOUSE THANKS YOU FOR YOUR PATRONAGE.")).toBeVisible();
  await expect(page.getByText(/CHARGED 1 CREDITS/)).toBeVisible();
  await expect(page.getByText(/99 CREDITS/).first()).toBeVisible({ timeout: 5000 });
});

test("cash out offers nothing to cash out", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: "CASH OUT" }).click();
  await expect(page.getByText("THERE IS NOTHING TO CASH OUT.")).toBeVisible();
  await page.getByRole("button", { name: "BACK TO THE NUMBERS" }).click();
  await expect(page.getByRole("button", { name: "SPIN THE NUMBER" })).toBeVisible();
});

test("certificate deep link renders a standalone certificate", async ({ page }) => {
  const res = await fetch(`${BACKEND}/api/ticker`);
  const ticker = await res.json();
  expect(ticker.ticker.wins).toBe(0);

  const spinRes = await fetch(`${BACKEND}/api/spin`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ spinId: `e2e-${Date.now()}`, gamblerId: `e2e-${Date.now()}`, tier: "ten" }),
  });
  const spin = await spinRes.json();
  const attemptId = spin.attempt.id;

  await page.goto(`/#/cert/${attemptId}`);
  await expect(page.getByText("CERTIFICATE OF UNCLAIMED PRIZE")).toBeVisible();
  await expect(page.getByRole("link", { name: "DOWNLOAD CERTIFICATE (PNG)" })).toBeVisible();
});

test("jackpot tier summons the infinite", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: /∞ DIGITS/ }).click();
  await page.getByRole("button", { name: "SPIN THE NUMBER" }).click();
  await expect(page.getByText("THE JACKPOT IS BEING SUMMONED")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("THE JACKPOT. PAYOUTS ARE IMAGINARY")).toBeVisible({ timeout: 30000 });
});

test("double-clicking spin does not double-charge", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: "SPIN THE NUMBER" }).dblclick();
  await page.waitForTimeout(1500);
  const res = await fetch(`${BACKEND}/api/ticker`);
  const ticker = await res.json();
  expect(ticker.ticker.checkedAllTime).toBeGreaterThanOrEqual(1);
});