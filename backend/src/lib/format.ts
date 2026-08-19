export function groupDigits(s: string): string {
  if (s === "∞") return "∞";
  let out = "";
  let count = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    out = s[i] + out;
    count++;
    if (count % 3 === 0 && i > 0) out = "," + out;
  }
  return out;
}

export function formatCredits(n: number): string {
  return n.toLocaleString("en-US");
}