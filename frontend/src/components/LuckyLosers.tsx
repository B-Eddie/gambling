import { useEffect, useState } from "react";
import { ui } from "../copy.ts";
import { api, type LeaderboardResponse } from "../lib/api.ts";

const POLL_MS = 8000;

export function LuckyLosers({ gamblerId }: { gamblerId: string }) {
  const [leaders, setLeaders] = useState<LeaderboardResponse["leaders"]>([]);

  useEffect(() => {
    let alive = true;
    async function poll() {
      try {
        const res = await api.leaderboard();
        if (alive) setLeaders(res.leaders);
      } catch {
        // the ladder stands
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
      <div className="text-magenta glow-magenta text-xs tracking-widest mb-3">
        {ui.losers.heading}
      </div>
      {leaders.length === 0 && <div className="text-dim text-xs">{ui.losers.empty}</div>}
      <div className="space-y-1.5">
        {leaders.map((l, i) => {
          const me = l.gamblerId === gamblerId;
          return (
            <div key={l.gamblerId} className="flex items-baseline gap-2 text-xs">
              <span className={`w-5 ${i === 0 ? "text-gold" : "text-dim"}`}>{i + 1}.</span>
              <span className={me ? "text-neon font-bold" : "text-txt"}>
                GAMBLER #{l.gamblerId}
                {me && <span className="text-neon glow-neon ml-1">({ui.losers.you})</span>}
              </span>
              <span className="flex-1 border-b border-dotted border-line" />
              <span className="text-dim">{l.attempts} SPINS</span>
              <span className="text-gold font-bold">{l.creditsSpent.toLocaleString("en-US")} CR</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}