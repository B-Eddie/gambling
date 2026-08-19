import { useEffect, useMemo, useRef, useState } from "react";
import { ui, type TierId } from "../copy.ts";
import type { CheckOutcome } from "../lib/api.ts";

const STALL_BASE = 2800;
const STALL_JITTER = 2800;

interface Props {
  tier: TierId;
  checks: CheckOutcome[];
  attemptsCount: number;
  onDone: () => void;
}

interface NamedCheck {
  id: string;
  name: string;
  status: string;
  detail: string;
}

const LANDED_ROW: NamedCheck = {
  id: "landed",
  name: "NUMBER LANDED. THE CHECKS AWAIT.",
  status: "checked",
  detail: "",
};

export function VerificationMontage({ tier, checks, attemptsCount, onDone }: Props) {
  const [progress, setProgress] = useState(4);
  const [interjection, setInterjection] = useState<string | null>(null);
  const [completed, setCompleted] = useState<string[]>([LANDED_ROW.name]);
  const [line, setLine] = useState(1);
  const timers = useRef<number[]>([]);

  const escalated = useMemo(() => {
    return ui.montage.escalation
      .filter((e) => attemptsCount >= e.after)
      .map((e) => ({ id: e.name, name: `${e.name} ${e.note}`, status: "ceremonial", detail: "" }));
  }, [attemptsCount]);

  const shown: NamedCheck[] =
    tier === "infinity" ? [LANDED_ROW, ...checks] : [LANDED_ROW, ...checks, ...escalated];

  const stallMs = useMemo(() => STALL_BASE + Math.random() * STALL_JITTER, []);

  useEffect(() => {
    const at = (fn: () => void, ms: number) => {
      timers.current.push(window.setTimeout(fn, ms));
    };
    at(() => {
      shown.forEach((c, i) => {
        at(() => {
          setCompleted((done) => [...done, c.name]);
          setLine(i + 1);
        }, 900 + i * 1100);
      });
      at(() => setProgress(99), 900 + shown.length * 1100 + 400);
      ui.montage.interjections.forEach((text, i) => {
        at(() => setInterjection(text), 600 + i * 2600);
      });
      at(() => {
        setProgress(100);
        setLine(shown.length + 1);
      }, 900 + shown.length * 1100 + stallMs + 300);
      at(onDone, 900 + shown.length * 1100 + stallMs + 1400);
    }, 400);
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <div className="panel rounded-sm p-5 md:p-7 max-w-2xl mx-auto w-full">
      <div className="text-neon glow-neon text-sm tracking-widest mb-4 blink">
        {ui.montage.heading}
      </div>
      <div className="space-y-2 mb-5 min-h-40">
        {shown.map((c, i) => {
          const done = completed.includes(c.name);
          return (
            <div
              key={`${c.id}-${i}`}
              className="ceremony-line flex items-baseline gap-3 text-sm"
              style={{ animationDelay: `${i * 110}ms` }}
            >
              <span className={done ? "text-neon" : "text-dim"}>
                {done ? "[ OK ]" : "[ ... ]"}
              </span>
              <span className={done ? "text-txt" : "text-dim"}>{c.name}</span>
              {done && i === line - 1 && <span className="text-dim text-xs">— HOLD ON</span>}
            </div>
          );
        })}
      </div>
      <div className="mb-2 flex justify-between text-xs text-dim">
        <span>{ui.montage.progress}</span>
        <span>{Math.min(progress, 99)}%</span>
      </div>
      <div className="h-2 bg-panel2 border border-line rounded-sm overflow-hidden">
        <div
          className="stall-bar h-full bg-neon"
          style={{ width: `${Math.max(progress, 4)}%` }}
        />
      </div>
      <div className="mt-4 min-h-10 text-dim text-xs">
        {progress >= 99 && progress < 100 && (
          <span className="text-gold glow-gold">{ui.montage.wait}</span>
        )}
        {interjection && progress < 99 && <span>{interjection}</span>}
        {progress === 100 && <span className="text-neon glow-neon">{ui.montage.done}</span>}
      </div>
    </div>
  );
}