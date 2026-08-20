import type { Store } from "./store.ts";
import { MemoryStore } from "./stores/memoryStore.ts";

export const FREE_SPINS = 5;
export const DEPOSIT_CREDITS = 100;

export type { Store };

let store: Store | null = null;
let storePromise: Promise<Store> | null = null;

export function getStore(): Promise<Store> {
  if (store) return Promise.resolve(store);
  if (!storePromise) {
    const impl = (
      process.env.STORE ??
      (process.env.VERCEL === "1" ? "memory" : "sqlite")
    ).toLowerCase();
    storePromise =
      impl === "memory"
        ? Promise.resolve(new MemoryStore())
        : import(`./stores/${impl}Store`).then((m) => new m.SqliteStore());
    storePromise.then((s) => {
      store = s;
    });
  }
  return storePromise;
}

export function closeDb(): void {
  store?.close();
  store = null;
  storePromise = null;
}