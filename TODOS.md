# TODOS

## 1. Structural decisions from eng review (2026-08-19)
Capture the four eng-review structural decisions before writing code:
- Checks registry (data-driven: `{ id, name, minTier, maxTier, run(n), verdictCopy, whyLostCopy }`)
- Central copy.ts module (all deadpan house copy in one file)
- String-based number formatter (BigInt-safe, shared by reels/certificate/ticker)
- Single db.ts boundary (better-sqlite3 isolated; serverless migration = one-file swap)
- Goldbach: trial decomposition + deterministic Miller-Rabin (NOT segmented sieve)
- Numbers > 15 digits: decimal STRING transport + SQLite TEXT storage

## 2. House style guide (voice doc)
Write PLAYBOOK.md capturing the deadpan voice rules:
- "WINS: 0" must stay true forever and be bragged about
- Every error path is a joke (no silent failures)
- Tone guide: deadpan honesty, no sarcasm labels, short sentences
- Cash-out screen copy: "There is nothing to cash out."

## 3. Ticker: SSE vs polling (decide before day 2)
The design doc lists this as an open question. Default: polling every few
seconds (simpler, good enough at this scale). Choose SSE only if the ticker
becomes a spectator-sport centerpiece (the "watching strangers lose in real
time" experience needs it).

## 4. Free-spin trial integrity (from eng review)
Free spins live in the server wallet ledger, not localStorage. Soft
per-gambler-ID rate limit on /api/spin. Copy: "CLEARING YOUR COOKIES DOES
NOT RESET THE FREE TRIAL. BUT WE'RE GLAD YOU'RE THIS INVESTED IN A CASINO
THAT NEVER PAYS." Plus, per outside voice: the trial is unenforceable
without auth (fresh identity = fresh spins) — lean into it: "FREE TRIAL:
5 SPINS* (*unenforceable, we know)"

## 5. Voice spec before code (from outside voice, P0)
Write the full deadpan voice BEFORE any code: sample verdicts, refusals,
certificate text, error paths. The copy is the product; the backend is
scaffolding. Build order: copy → theater → checks.

## 6. Dark pattern → parody table (from outside voice)
Enumerate every gambling dark pattern and its parody implementation in the
design doc: fake "12 people spun in the last minute", countdown timers,
loss-chasing prompts, VIP status, confetti-on-loss, "Are you sure you want
to stop? Your luck is about to turn.", near-miss stall, bad defaults.

## 7. Comedy rotation (from outside voice)
Vary the loss sequence: stall % varies per spin, fake "check interrupted"
errors, montage absurdity escalates with spins today. One fixed sequence
dies by spin 5.

## 8. Certificate share mechanism (from outside voice)
Certificate = live URL + client-side canvas PNG export (no server image
generation). A dead social link is no distribution at all.

## 9. Twin primes: real check, category-error copy (from outside voice)
Twins is the cheapest check (Miller-Rabin on n and n±2, works at ANY size).
Make it a real check, not ceremonial, with copy that leans into the fact
that one pair proves nothing: "A twin prime pair. There are infinitely
many of these. This changes nothing."