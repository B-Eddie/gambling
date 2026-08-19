import { useState } from "react";
import { ui } from "../copy.ts";
import { api, ApiError } from "../lib/api.ts";

interface Props {
  gamblerId: string;
  onCredits: (credits: number) => void;
  onClose: () => void;
}

type Stage = "form" | "processing" | "declined";

export function DepositModal({ gamblerId, onCredits, onClose }: Props) {
  const [stage, setStage] = useState<Stage>("form");
  const [error, setError] = useState<string | null>(null);
  const [granted, setGranted] = useState<string | null>(null);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setStage("processing");
    await new Promise((r) => setTimeout(r, 1600));
    try {
      const res = await api.checkout(gamblerId);
      setGranted(res.granted);
      setStage("declined");
      onCredits(res.wallet.credits);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : ui.errors.generic);
      setStage("form");
    }
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="panel rounded-sm p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-1">
          <div className="text-magenta glow-magenta text-sm tracking-widest font-bold">
            {ui.deposit.title}
          </div>
          <button onClick={onClose} className="text-dim hover:text-txt text-xs" aria-label="close">
            [ CLOSE ]
          </button>
        </div>
        <div className="text-dim text-xs mb-5">{ui.deposit.sub}</div>

        {stage === "form" && (
          <form onSubmit={pay} className="space-y-3">
            <Field label={ui.deposit.cardName}>
              <input required placeholder={ui.deposit.placeholderName} className={inputCls} />
            </Field>
            <Field label={ui.deposit.cardNumber}>
              <input required inputMode="numeric" placeholder={ui.deposit.placeholderCard} className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={ui.deposit.cardExpiry}>
                <input required placeholder="12/34" className={inputCls} />
              </Field>
              <Field label={ui.deposit.cardCvv}>
                <input required inputMode="numeric" placeholder="•••" className={inputCls} />
              </Field>
            </div>
            {error && <div className="text-err text-xs">{error}</div>}
            <button
              type="submit"
              className="w-full border border-magenta text-magenta hover:bg-magenta/10 py-3 rounded-sm tracking-widest font-bold text-sm"
            >
              {ui.deposit.submit}
            </button>
          </form>
        )}

        {stage === "processing" && (
          <div className="text-center py-8 text-neon glow-neon blink text-sm tracking-widest">
            {ui.deposit.processing}
          </div>
        )}

        {stage === "declined" && (
          <div className="text-center py-6 space-y-4">
            <div className="text-err font-bold tracking-widest">{ui.deposit.declined}</div>
            {granted && <div className="text-neon glow-neon text-sm">{granted}</div>}
            <button
              onClick={onClose}
              className="border border-neon text-neon hover:bg-neon/10 px-6 py-3 rounded-sm tracking-widest text-sm font-bold"
            >
              {ui.deposit.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs text-dim tracking-widest">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

const inputCls =
  "w-full bg-panel2 border border-line focus:border-magenta outline-none px-3 py-2.5 text-sm rounded-sm text-txt placeholder:text-dim/50";