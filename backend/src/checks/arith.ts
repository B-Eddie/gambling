export interface PartialFactorization {
  factors: [bigint, number][];
  remaining: bigint;
  fullyFactored: boolean;
  trials: number;
}

export function trialDivide(n: bigint, limit: bigint): PartialFactorization {
  const factors: [bigint, number][] = [];
  let m = n;
  let d = 2n;
  let trials = 0;
  let hitLimit = false;
  while (d * d <= m) {
    if (d > limit) {
      hitLimit = true;
      break;
    }
    trials++;
    if (m % d === 0n) {
      let e = 0;
      while (m % d === 0n) {
        m /= d;
        e++;
      }
      factors.push([d, e]);
    }
    d = d === 2n ? 3n : d + 2n;
  }
  return {
    factors,
    remaining: m,
    fullyFactored: !hitLimit,
    trials,
  };
}

export function distinctPrimes(f: PartialFactorization): number {
  return f.factors.length + (f.remaining > 1n ? 1 : 0);
}

export function totalPrimeFactors(f: PartialFactorization): number {
  const known = f.factors.reduce((acc, [, e]) => acc + e, 0);
  return known + (f.remaining > 1n ? 1 : 0);
}

export function isSquarefree(f: PartialFactorization): boolean {
  return f.factors.every(([, e]) => e === 1) && f.remaining <= 1n;
}

export function largestKnownFactor(f: PartialFactorization): bigint {
  let largest = 1n;
  for (const [p] of f.factors) {
    if (p > largest) largest = p;
  }
  if (f.remaining > largest) largest = f.remaining;
  return largest;
}

export function divisorSum(f: PartialFactorization): bigint {
  let sum = 1n;
  for (const [p, e] of f.factors) {
    let term = 0n;
    let pk = 1n;
    for (let i = 0; i <= e; i++) {
      term += pk;
      pk *= p;
    }
    sum *= term;
  }
  if (f.remaining > 1n && f.fullyFactored) sum *= 1n + f.remaining;
  return sum;
}

export function properDivisorSum(f: PartialFactorization): bigint {
  return divisorSum(f) - factorProduct(f);
}

export function factorProduct(f: PartialFactorization): bigint {
  let prod = 1n;
  for (const [p, e] of f.factors) {
    for (let i = 0; i < e; i++) prod *= p;
  }
  if (f.remaining > 1n && f.fullyFactored) prod *= f.remaining;
  return prod;
}