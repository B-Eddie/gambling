import { useEffect, useState } from "react";
import { ui } from "../copy.ts";
import { api, ApiError } from "../lib/api.ts";
import type { CheckOutcome } from "../lib/api.ts";
import { CertificateCanvas } from "../components/CertificateCanvas.tsx";

export function CertPage({ attemptId, onBack }: { attemptId: string; onBack: () => void }) {
  const [attempt, setAttempt] = useState<{
    id: string;
    tier: string;
    number: string;
    checks: CheckOutcome[];
    createdAt: number;
    freeSpin: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .attempt(attemptId)
      .then((res) => setAttempt(res.attempt))
      .catch((err) => setError(err instanceof ApiError ? err.message : ui.errors.generic));
  }, [attemptId]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <button
        onClick={onBack}
        className="self-start mb-4 border border-neon text-neon hover:bg-neon/10 px-4 py-2 rounded-sm tracking-widest text-xs font-bold"
      >
        {ui.cert.back}
      </button>
      {error && <div className="panel rounded-sm p-6 text-err tracking-widest">{error}</div>}
      {!attempt && !error && (
        <div className="text-neon glow-neon blink tracking-widest text-sm">
          FETCHING THE CERTIFICATE...
        </div>
      )}
      {attempt && (
        <div className="max-w-3xl w-full space-y-4">
          <div className="text-gold glow-gold text-sm tracking-widest text-center">
            {ui.cert.title}
          </div>
          <CertificateCanvas
            number={attempt.number}
            gamblerId={localStorage.getItem("tc.gambler") ?? "????"}
            attemptId={attempt.id}
            createdAt={attempt.createdAt}
            checks={attempt.checks}
            tier={attempt.tier}
            freeSpin={attempt.freeSpin}
          />
        </div>
      )}
    </div>
  );
}