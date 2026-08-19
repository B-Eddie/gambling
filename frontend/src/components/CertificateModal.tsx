import { ui } from "../copy.ts";
import type { CheckOutcome } from "../lib/api.ts";
import { CertificateCanvas } from "./CertificateCanvas.tsx";

interface Props {
  attempt: {
    id: string;
    tier: string;
    number: string;
    checks: CheckOutcome[];
    createdAt: number;
    freeSpin: boolean;
  };
  onClose: () => void;
}

export function CertificateModal({ attempt, onClose }: Props) {
  const liveUrl = `${window.location.origin}/#/cert/${attempt.id}`;
  return (
    <div
      className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="panel rounded-sm p-6 max-w-3xl w-full my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <div className="text-gold glow-gold text-sm tracking-widest">{ui.cert.title}</div>
          <button
            onClick={onClose}
            className="text-dim hover:text-txt text-xs tracking-widest"
            aria-label="close"
          >
            [ CLOSE ]
          </button>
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
        <div className="mt-4 text-xs text-dim space-y-2">
          <div>
            {ui.cert.deepLink} <span className="text-neon">{liveUrl}</span>
          </div>
          <div>{ui.cert.share}: SEND IT TO SOMEONE WHO LOST WORSE. IT HELPS. IT DOES NOT HELP.</div>
        </div>
      </div>
    </div>
  );
}