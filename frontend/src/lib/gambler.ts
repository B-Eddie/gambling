const KEY = "tc.gambler";

export function gamblerId(): string {
  const existing = localStorage.getItem(KEY);
  if (existing && /^\d{4,8}$/.test(existing)) return existing;
  const id = String(1000 + Math.floor(Math.random() * 9000));
  localStorage.setItem(KEY, id);
  return id;
}

export function resetGambler(): void {
  localStorage.removeItem(KEY);
}