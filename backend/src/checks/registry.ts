import { runGoldbach } from "./goldbach.ts";
import { runCollatz } from "./collatz.ts";
import { runMertens } from "./mertens.ts";
import { runOddPerfect } from "./oddPerfect.ts";
import { runLychrel } from "./lychrel.ts";
import { runAndrica } from "./andrica.ts";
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
  { id: "mertens", name: "THE MERTENS CONJECTURE", run: runMertens },
  { id: "odd-perfect", name: "THE ODD PERFECT NUMBER", run: runOddPerfect },
  { id: "lychrel", name: "THE PALINDROME CONJECTURE", run: runLychrel },
  { id: "andrica", name: "ANDRICA'S CONJECTURE", run: runAndrica },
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
        id: "mertens",
        name: "THE MERTENS CONJECTURE",
        status: "refused",
        detail:
          "THE INFINITE HAS NO MERTENS FUNCTION. IT HAS NO FUNCTION. IT HAS NO RESPECT FOR FUNCTIONS.",
      },
      {
        id: "odd-perfect",
        name: "THE ODD PERFECT NUMBER",
        status: "refused",
        detail:
          "THE INFINITE IS NOT AN ODD PERFECT NUMBER. THE INFINITE IS NOT EVEN A NUMBER.",
      },
      {
        id: "lychrel",
        name: "THE PALINDROME CONJECTURE",
        status: "refused",
        detail:
          "WE REVERSED THE INFINITE. IT WAS STILL INFINITE. THE CONJECTURE IS UNAFFECTED.",
      },
      {
        id: "andrica",
        name: "ANDRICA'S CONJECTURE",
        status: "refused",
        detail:
          "THE NEXT PRIME AFTER THE INFINITE IS UNKNOWN. THE INFINITE IS THE NEXT PRIME AFTER EVERYTHING.",
      },
    ];
  }
  return REAL_CHECKS.map((spec) => spec.run(number));
}