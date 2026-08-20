# THEOREM CASINO

**THE ONLY CASINO WHERE THE HOUSE ALWAYS WINS AND THE ODDS ARE 100%**

Generate a number. Test it against the greatest unsolved problems in mathematics.
Fail to disprove them. Everyone has so far.

A deadpan parody casino: you pay fake credits to spin random numbers against
Goldbach, Collatz, the Mertens conjecture, the odd perfect number, the
palindrome conjecture, and Andrica's conjecture — six unsolved problems that a
single number could actually disprove (chance of that happening: essentially
zero; that is the point). The checks are real where they're computable and
ceremonially honest where they aren't. The payout is imaginary. The certificate
is notarized.

- `WINS: 0` — this number has never changed. It never will.
- Free trial: 5 spins* (*unenforceable, we know)
- Fake checkout: your card is declined for being imaginary. Credits granted anyway.
- The jackpot is ∞ digits and costs 1,000,000 credits. Nobody has ever afforded it.
- Every attempt gets a downloadable **Certificate of Unclaimed Prize** with a
  shareable deep link (`/#/cert/<spin-id>`).

## Stack

| Piece | Tech |
| --- | --- |
| Frontend | React 19 + Vite + Tailwind v4 + canvas-confetti |
| Backend | Hono (serverless-ready), pluggable store |
| Storage | better-sqlite3 (local dev, WAL, indexed) or in-memory store (Vercel) |
| Checks | BigInt Miller-Rabin, trial-decomposition Goldbach, capped Collatz, Mertens function O(n^(2/3)), divisor-sum odd-perfect check, reverse-and-add palindrome check, next-prime Andrica check |
| Tests | Vitest (42 unit/integration) + Playwright (6 E2E) |

## Run it

```bash
npm install            # monorepo: installs backend + frontend

# terminal 1 — backend on :8787
npm run dev --prefix backend

# terminal 2 — frontend on :5173 (proxies /api to the backend)
npm run dev --prefix frontend
```

Then open http://localhost:5173

## Test it

```bash
npm test --prefix backend   # checks, wallet, idempotency, tiers
npm run test:e2e --prefix frontend # full player journeys (needs both servers)
```

## Deploy

**Vercel** (zero config, recommended):

1. `vercel link --yes && vercel deploy --prod --yes` — or import this repo in
   Vercel with the **Services** framework (the frontend/backend split lives in
   `vercel.json`).
2. That's it. Vercel builds the frontend service (vite → `dist`) and the
   backend service (Hono entrypoint `backend/src/index.ts`) separately, then
   routes `/api/*` to the backend and everything else to the frontend.

On Vercel the app runs the **in-memory store**: serverless functions have no
disk, so wallets, attempts, and the ladder of losers reset whenever the function
cold-starts. The house has no memory. For durable storage, add a store backend
(e.g. Vercel Postgres) behind the `Store` interface in `backend/src/store.ts`.

**Anywhere with a disk** (Railway/Render/your laptop): run the backend as a
Node server — it falls back to better-sqlite3 (`data/theorem-casino.db`) with
the same interface.

- Force the store with `STORE=memory|sqlite`; Vercel picks `memory` automatically.
- The voice (all copy) lives in `backend/src/copy.ts` and `frontend/src/copy.ts`.
  The jokes are the product; the math is the packaging.

## The house rules

- No real payments. Ever. The moment money is real, the parody becomes the thing
  it mocks — and with a 0% win rate, that's not a casino, that's fraud.
- The checks never lie: Goldbach is actually verified up to 14 digits, Collatz
  actually runs (capped at 10⁶ steps), the Mertens function is actually computed
  for every number up to 10¹⁰, the odd-perfect divisor sum is actually computed
  up to 12 digits. Above that, the house says exactly why it didn't run them:
  "THIS CHECK WOULD TAKE LONGER THAN THE UNIVERSE. SO WE DIDN'T RUN IT."
- Only unsolved theorems that a single number could disprove get a check. The
  house refuses to waste your number on already-proven theorems.

Made for fun, math, and a $0.00 payout. — The House