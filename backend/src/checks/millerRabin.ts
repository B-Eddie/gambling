const SMALL_PRIMES = [
  2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n, 67n,
  71n, 73n, 79n, 83n, 89n, 97n,
];

const EPPSTEIN_WITNESSES = [2n, 3n, 5n, 7n, 11n, 13n, 17n];

const BOUND_64BIT = 3_317_044_064_679_887_385_961_981n;

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod;
    exp = exp >> 1n;
    base = (base * base) % mod;
  }
  return result;
}

export function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of SMALL_PRIMES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let s = 0n;
  while (d % 2n === 0n) {
    d = d / 2n;
    s += 1n;
  }
  const witnesses = n < BOUND_64BIT ? EPPSTEIN_WITNESSES : SMALL_PRIMES;
  for (const a of witnesses) {
    if (a >= n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let r = 1n; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

export function nextPrime(n: bigint): bigint {
  let candidate = n < 2n ? 2n : n;
  while (!isPrime(candidate)) candidate += 1n;
  return candidate;
}