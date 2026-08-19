import { useEffect, useState } from "react";
import { ui } from "../copy.ts";
import { api, type TickerResponse } from "../lib/api.ts";

const POLL_MS = 5000;

export function Ticker() {
  const [ticker, setTicker] = useState<TickerResponse["ticker"] | null>(null);

  useEffect(() => {
    let alive = true;
    async function poll() {
      try {
        const res = await api.ticker();
        if (alive) setTicker(res.ticker);
      } catch {
        // the house will recover
      }
    }
    poll();
    const t = window.setInterval(poll, POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, []);

  return (
    <div className="panel rounded-sm p-4">
      <div className="text-neon glow-neon text-xs tracking-widest mb-3 blink">
        {ui.ticker.heading}
      </div>
      <div className="space-y-2 text-sm">
        <Stat label={ui.ticker.wins} value={ui.ticker.winsExplain} color="text-err" />
        <Stat label={ui.ticker.checkedToday} value={ticker ? String(ticker.checkedToday) : "…"} color="text-neon" />
        <Stat label={ui.ticker.allTime} value={ticker ? String(ticker.checkedAllTime) : "…"} color="text-neon" />
        <Stat
          label={ui.ticker.incinerated}
          value={ticker ? ticker.creditsIncinerated.toLocaleString("en-US") : "…"}
          color="text-gold"
        />
        <Stat label={ui.ticker.biggest} value={ticker?.biggestNumber ?? "…"} color="text-txt" small />
      </div>
    </div>
  );
}

function Stat({ label, value, color, small }: { label: string; value: string; color: string; small?: boolean }) {
  return (
    <div className="flex justify-between gap-3 items-baseline">
      <span className="text-dim text-xs tracking-widest">{label}</span>
      <span className={`${color} font-bold ${small ? "text-xs break-all text-right" : "text-sm"}`}>{value}</span>
    </div>
  );
}