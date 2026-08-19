import { runGoldbach } from "./goldbach.ts";
import { runCollatz } from "./collatz.ts";
import { runTwins } from "./twins.ts";
import { runMillennial } from "./millennial.ts";
import { INFINITY_STRING } from "../lib/numbers.ts";
import type { CheckResult } from "./goldbach.ts";

interface CheckSpec {
  id: string;
  name: string;
  run: (number: string) => CheckResult;
}

const REAL_CHECKS: CheckSpec[] = [
  { id: "goldbach", name: "GOLDBACH", run: runGoldbach },
  { id: "collatz", name: "COLLATZ", run: runCollatz },
  { id: "twins", name: "TWIN PRIMES", run: runTwins },
];

export function runAllChecks(number: string): CheckResult[] {
  if (number === INFINITY_STRING) {
    return [
      {
        id: "collatz",
        name: "THE COLLATZ CONJECTURE",
        status: "refused",
        detail: "THERE IS NO NUMBER. THE COLLATZ CONJECTURE IS UNAFFECTED.",
      },
      {
        id: "goldbach",
        name: "GOLDBACH'S CONJECTURE",
        status: "ceremonial",
        detail:
          "THE INFINITE IS NOT EVEN OR ODD. IT IS BEYOND SUCH THINGS. IT IS ALSO BEYOND GOLDBACH.",
      },
      {
        id: "twins",
        name: "THE TWIN PRIME CONJECTURE",
        status: "refused",
        detail: "THERE IS NO NUMBER. THE CONJECTURE REMAINS A CONJECTURE.",
      },
    ];
  }
  const results = REAL_CHECKS.map((spec) => spec.run(number));
  const big = BigInt(number) > 2n ** 200n;
  if (big) {
    return results.concat(runMillennial());
  }
  return results;
}