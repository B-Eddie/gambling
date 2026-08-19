import { copy } from "../copy.ts";
import type { CheckResult } from "./goldbach.ts";

export function runMillennial(): CheckResult[] {
  return copy.checks.millennial.map((m) => ({
    id: m.id,
    name: m.name,
    status: "ceremonial",
    detail: m.checked,
    meta: { whyLost: m.whyLost },
  }));
}