import { ui, type TierId } from "../copy.ts";

export interface CheckOutcome {
  id: string;
  name: string;
  status: string;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}

export interface SpinResponse {
  attempt: {
    id: string;
    tier: string;
    number: string;
    numberFormatted: string;
    freeSpin: boolean;
    freeSpinCopy: string;
    checks: CheckOutcome[];
    verdict: string;
    certificateUrl: string;
    createdAt: number;
  };
  wallet: {
    credits: number;
    freeSpinsUsed: number;
    freeSpinsTotal: number;
    freeSpinsCopy: string;
    freeSpinsFootnote: string;
  };
}

export interface WalletResponse {
  wallet: {
    credits: number;
    freeSpinsUsed: number;
    freeSpinsTotal: number;
    freeSpinsCopy: string;
    freeSpinsFootnote: string;
  };
}

export interface TickerResponse {
  ticker: {
    wins: number;
    winsCopy: string;
    checkedToday: number;
    checkedAllTime: number;
    creditsIncinerated: number;
    biggestNumber: string;
  };
}

export interface LeaderboardResponse {
  leaders: {
    gamblerId: string;
    attempts: number;
    creditsSpent: number;
    lastAt: number;
  }[];
}

export interface CheckoutResponse {
  declined: string;
  granted: string;
  creditsGranted: number;
  wallet: {
    credits: number;
    freeSpinsUsed: number;
    freeSpinsTotal: number;
  };
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "content-type": "application/json" },
    ...init,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? ui.errors.generic);
  }
  return body as T;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const api = {
  spin: (spinId: string, gamblerId: string, tier: TierId) =>
    http<SpinResponse>("/api/spin", {
      method: "POST",
      body: JSON.stringify({ spinId, gamblerId, tier }),
    }),
  wallet: (gamblerId: string) => http<WalletResponse>(`/api/wallet/${gamblerId}`),
  checkout: (gamblerId: string) =>
    http<CheckoutResponse>("/api/checkout", {
      method: "POST",
      body: JSON.stringify({ gamblerId }),
    }),
  ticker: () => http<TickerResponse>("/api/ticker"),
  leaderboard: () => http<LeaderboardResponse>("/api/leaderboard"),
  attempt: (id: string) =>
    http<{ attempt: SpinResponse["attempt"] }>(`/api/attempts/${id}`),
};