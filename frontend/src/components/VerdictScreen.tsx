import confetti from "canvas-confetti";
import { useEffect } from "react";
import { ui } from "../copy.ts";
import type { CheckOutcome, SpinResponse } from "../lib/api.ts";
import { CertificateModal } from "./CertificateModal.tsx";

interface Props {
  result: SpinResponse;
  onReset: () => void;
  onShowCertificate: () => void;
  showCertificate: boolean;
  onCloseCertificate: () => void;
}

export function VerdictScreen({
  result,
  onReset,
  onShowCertificate,
  showCertificate,
  onCloseCertificate,
}: Props) {
  const { attempt, wallet } = result;
  const jackpot = attempt.tier === "infinity";

  useEffect(() => {
    if (jackpot) return;
    const colors = ["#111111", "#333333", "#555555", "#e8e8f0", "#ffd700"];
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.4 },
      colors,
      scalar: 0.9,
      ticks: 90,
    });
  }, [attempt.id]);

  return (
    <div className="panel rounded-sm p-5 md:p-8 max-w-2xl mx-auto w-full text-left">
      <div className="flex justify-between items-start gap-4 mb-4">
        <div>
          <div className="text-dim text-xs tracking-widest mb-1">{ui.verdict.heading}</div>
          <div className={`text-2xl md:text-3xl font-bold tracking-tight ${jackpot ? "text-gold glow-gold" : "text-txt"}`}>
            {attempt.freeSpin ? "YOU LOST NOTHING" : "YOU LOST"}
          </div>
        </div>
        <div className="text-right text-xs text-dim">
          <div>SPIN #{attempt.id.slice(0, 8)}</div>
          <div>{new Date(attempt.createdAt).toLocaleString()}</div>
        </div>
      </div>

      <div className={`text-neon glow-neon font-bold text-lg md:text-xl mb-5 leading-snug ${jackpot ? "text-gold glow-gold" : "text-neon glow-neon"}`}>
        {jackpot ? attempt.verdict.split("\n")[0] : "CONGRATULATIONS. YOU HAVE DISPROVEN NOTHING."}
      </div>

      <div className="text-dim text-xs mb-4">YOUR NUMBER:</div>
      <div className="break-all text-sm md:text-base bg-panel2 border border-line rounded-sm p-3 mb-6 font-bold text-txt">
        {attempt.numberFormatted}
      </div>

      <div className="space-y-3 mb-6">
        {attempt.checks.map((c) => (
          <CheckLine key={c.id} check={c} />
        ))}
      </div>

      <div className="border-t border-line pt-4 mb-6 space-y-2 text-xs text-dim">
        <div>{attempt.freeSpinCopy}</div>
        {!attempt.freeSpin && <div>{ui.verdict.charged}</div>}
        <div className="text-gold glow-gold">{ui.verdict.prize}</div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onShowCertificate}
          className="flex-1 border border-magenta text-magenta hover:bg-magenta/10 px-4 py-3 rounded-sm tracking-widest text-sm font-bold"
        >
          {ui.verdict.certificate}
        </button>
        <button
          onClick={onReset}
          className="flex-1 border border-neon text-neon hover:bg-neon/10 px-4 py-3 rounded-sm tracking-widest text-sm font-bold"
        >
          {ui.verdict.tryAgain}
        </button>
      </div>

      <div className="text-center text-[10px] text-dim mt-4">
        BALANCE: {wallet.credits.toLocaleString("en-US")} CREDITS · {wallet.freeSpinsUsed}/{wallet.freeSpinsTotal} FREE SPINS USED
      </div>

      {showCertificate && (
        <CertificateModal attempt={attempt} onClose={onCloseCertificate} />
      )}
    </div>
  );
}

function CheckLine({ check }: { check: CheckOutcome }) {
  const color =
    check.status === "checked"
      ? "text-neon"
      : check.status === "ceremonial"
        ? "text-gold"
        : check.status === "refused"
          ? "text-dim"
          : "text-err";
  return (
    <div>
      <div className={`text-xs font-bold tracking-widest ${color}`}>
        {check.name} — {statusLabel(check.status)}
      </div>
      <div className="text-sm text-txt/80 mt-0.5">{check.detail}</div>
    </div>
  );
}

function statusLabel(status: string): string {
  switch (status) {
    case "checked":
      return "CHECKED. UNIMPRESSED.";
    case "ceremonial":
      return "CEREMONIAL. UNNECESSARY.";
    case "refused":
      return "REFUSED. UNCONCERNED.";
    case "capped":
      return "CAPPED. UNFINISHED.";
    case "suspicious":
      return "SUSPICIOUS. UNPRECEDENTED.";
    default:
      return "UNKNOWN.";
  }
}