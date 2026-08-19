# THEOREM CASINO

**THE ONLY CASINO WHERE THE HOUSE ALWAYS WINS AND THE ODDS ARE 100%**

Generate a number. Test it against the greatest unsolved problems in mathematics.
Fail to disprove them. Everyone has so far.

A deadpan parody casino: you pay fake credits to spin random numbers against
Goldbach, Collatz, the twin prime conjecture, and the Millennium Prize Problems.
The checks are real where they're computable and ceremonially honest where they
aren't. The payout is imaginary. The certificate is notarized.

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
| Backend | Hono + better-sqlite3 (WAL, indexed, transaction-safe spins) |
| Checks | BigInt Miller-Rabin (deterministic 7-witness < 3.3×10²⁴), trial-decomposition Goldbach, capped Collatz |
| Tests | Vitest (31 unit/integration) + Playwright (6 E2E) |

## Run it

```bash
# terminal 1 — backend on :8787
cd backend && npm install && npm run dev

# terminal 2 — frontend on :5173 (proxies /api to the backend)
cd frontend && npm install && npm run dev
```

Then open http://localhost:5173

## Test it

```bash
cd backend && npm test          # checks, wallet, idempotency, tiers
cd frontend && npm run test:e2e # full player journeys (needs both servers)
```

## Deploy notes

- Backend needs a **persistent disk** (better-sqlite3 does not work on
  read-only serverless filesystems). Railway/Render with a mounted volume; the
  whole DB driver lives behind `backend/src/db.ts` so swapping to
  @libsql/client/Turso later is a one-file change.
- Frontend is static — deploy anywhere.
- The voice (all copy) lives in `backend/src/copy.ts` and `frontend/src/copy.ts`.
  The jokes are the product; the math is the packaging.

## The house rules

- No real payments. Ever. The moment money is real, the parody becomes the thing
  it mocks — and with a 0% win rate, that's not a casino, that's fraud.
- The checks never lie: Goldbach is actually verified up to 14 digits, Collatz
  actually runs (capped at 10⁶ steps), twin primes are actually tested. Above
  that, the house says exactly why it didn't run them:
  "THIS CHECK WOULD TAKE LONGER THAN THE UNIVERSE. SO WE DIDN'T RUN IT."

Made for fun, math, and a $0.00 payout. — The House