import { useEffect, useRef, useState } from "react";

const WINDOW = 12;

interface Props {
  number: string;
  onDone: () => void;
}

export function ReelTheater({ number, onDone }: Props) {
  const digits = number.split("");
  const isInfinity = number === "∞";
  const windowStart = Math.max(0, digits.length - WINDOW);
  const staticHead = digits.slice(0, windowStart).join("");
  const windowDigits = digits.slice(windowStart);
  const timers = useRef<number[]>([]);
  const [display, setDisplay] = useState<string[]>(
    windowDigits.map(() => "0"),
  );
  const [locked, setLocked] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (isInfinity) {
      const t = window.setTimeout(() => {
        setDone(true);
        onDone();
      }, 2600);
      return () => window.clearTimeout(t);
    }
    windowDigits.forEach((finalDigit, i) => {
      const lockAt = 500 + i * 160;
      const roll = window.setInterval(() => {
        setDisplay((d) => {
          const next = [...d];
          next[i] = String(Math.floor(Math.random() * 10));
          return next;
        });
      }, 42 + Math.random() * 50);
      timers.current.push(roll as unknown as number);
      const lock = window.setTimeout(() => {
        window.clearInterval(roll);
        setDisplay((d) => {
          const next = [...d];
          next[i] = finalDigit;
          return next;
        });
        setLocked((l) => [...l, i]);
        timers.current.push(lock as unknown as number);
      }, lockAt);
    });
    const flipTimer = window.setTimeout(() => {
      const last = windowDigits.length - 1;
      setDisplay((d) => {
        const next = [...d];
        next[last] = windowDigits[last] === "0" ? "9" : String(Number(windowDigits[last]) - 1);
        return next;
      });
      const flipBack = window.setTimeout(() => {
        setDisplay((d) => {
          const next = [...d];
          next[last] = windowDigits[last];
          return next;
        });
        setDone(true);
        const linger = window.setTimeout(() => {
          onDone();
        }, 900);
        timers.current.push(linger as unknown as number);
      }, 420);
      timers.current.push(flipBack as unknown as number);
    }, 500 + windowDigits.length * 160 + 300);
    timers.current.push(flipTimer as unknown as number);
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, [number]);

  if (isInfinity) {
    return (
      <div className="flex flex-col items-center gap-6 py-10">
        <div className="jackpot-pulse text-8xl font-bold text-gold">∞</div>
        <div className="text-gold glow-gold text-sm tracking-widest">
          THE JACKPOT IS BEING SUMMONED. IT HAS BEEN SUMMONED. IT WAS ALWAYS THERE.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      {staticHead && (
        <div className="text-2xl text-dim tracking-wider break-all max-w-full">
          {grouped(staticHead)}
        </div>
      )}
      <div className="flex gap-1 md:gap-1.5 px-4 py-3 panel rounded-sm min-h-14 items-stretch justify-center overflow-x-auto max-w-full">
        {windowDigits.map((finalDigit, i) => {
          const isLocked = locked.includes(i);
          return (
            <div
              key={i}
              className={`text-4xl md:text-5xl font-bold tabular-nums w-9 md:w-11 text-center select-none ${
                isLocked ? "text-neon glow-neon" : "text-dim"
              } ${isLocked && i === windowDigits.length - 1 ? "digit-flip" : ""}`}
            >
              {display[i]}
            </div>
          );
        })}
      </div>
      {done && (
        <div className="text-neon glow-neon text-sm tracking-widest blink">
          NUMBER LANDED. THE CHECKS AWAIT.
        </div>
      )}
    </div>
  );
}

function grouped(s: string): string {
  let out = "";
  let count = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    out = s[i] + out;
    count++;
    if (count % 3 === 0 && i > 0) out = "," + out;
  }
  return out;
}