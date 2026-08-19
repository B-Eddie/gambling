import { useCallback, useEffect, useState } from "react";
import { ui, type TierId } from "./copy.ts";
import { api, ApiError, type SpinResponse } from "./lib/api.ts";
import { gamblerId } from "./lib/gambler.ts";
import { ReelTheater } from "./components/ReelTheater.tsx";
import { VerificationMontage } from "./components/VerificationMontage.tsx";
import { VerdictScreen } from "./components/VerdictScreen.tsx";
import { WalletBar } from "./components/WalletBar.tsx";
import { DepositModal } from "./components/DepositModal.tsx";
import { CashOutScreen } from "./components/CashOutScreen.tsx";
import { Ticker } from "./components/Ticker.tsx";
import { LuckyLosers } from "./components/LuckyLosers.tsx";
import { TierPicker } from "./components/TierPicker.tsx";
import { CertPage } from "./pages/CertPage.tsx";

type Phase = "idle" | "rolling" | "checking" | "verdict";

function hashAttemptId(): string | null {
  const m = window.location.hash.match(/^#\/cert\/([\w-]+)/);
  return m ? m[1] : null;
}

export function App() {
  const [id] = useState(gamblerId);
  const [wallet, setWallet] = useState({ credits: 0, freeSpinsUsed: 0, freeSpinsTotal: 5 });
  const [phase, setPhase] = useState<Phase>("idle");
  const [tier, setTier] = useState<TierId>("ten");
  const [result, setResult] = useState<SpinResponse | null>(null);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showCashOut, setShowCashOut] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [certAttemptId, setCertAttemptId] = useState<string | null>(hashAttemptId());

  useEffect(() => {
    const onHash = () => setCertAttemptId(hashAttemptId());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    api.wallet(id).then((res) => setWallet(res.wallet)).catch(() => {});
  }, [id]);

  const spin = useCallback(async () => {
    setError(null);
    setPhase("rolling");
    const spinId = crypto.randomUUID();
    try {
      const res = await api.spin(spinId, id, tier);
      setResult(res);
      setWallet(res.wallet);
      setAttemptsCount((n) => n + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : ui.errors.generic);
      setPhase("idle");
      return;
    }
  }, [id, tier]);

  const busy = phase !== "idle";

  if (certAttemptId) {
    return (
      <CertPage
        attemptId={certAttemptId}
        onBack={() => {
          window.location.hash = "";
          setCertAttemptId(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line px-4 md:px-8 py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-lg md:text-2xl font-bold tracking-widest text-magenta glow-magenta">
              {ui.site.title}
            </div>
            <div className="text-[10px] md:text-xs text-dim tracking-widest mt-1">
              {ui.site.tagline}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="text-xs text-dim tracking-widest">{ui.site.gambler(id)}</div>
            <WalletBar
              credits={wallet.credits}
              freeSpinsUsed={wallet.freeSpinsUsed}
              freeSpinsTotal={wallet.freeSpinsTotal}
              onDeposit={() => setShowDeposit(true)}
              onCashOut={() => setShowCashOut(true)}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 md:px-8 py-8">
        {showCashOut ? (
          <CashOutScreen credits={wallet.credits} onBack={() => setShowCashOut(false)} />
        ) : (
          <div className="space-y-6">
            <div className="text-center text-sm text-dim">
              {ui.site.welcome}
              <span className="text-gold glow-gold ml-2">
                {ui.site.freeTrial} <span className="text-[10px]">{ui.site.freeTrialFootnote}</span>
              </span>
            </div>

            {error && (
              <div className="panel rounded-sm p-4 text-err text-center text-sm tracking-widest border-err/40">
                {error}
              </div>
            )}

            <TierPicker selected={tier} onSelect={setTier} disabled={busy} />

            {phase === "idle" && !result && (
              <div className="flex flex-col items-center gap-3 py-10">
                <div className="text-dim text-xs tracking-widest blink">
                  {ui.spin.chooseFirst}
                </div>
                <button
                  onClick={spin}
                  className="border-2 border-neon text-neon glow-neon hover:bg-neon/10 px-10 py-4 rounded-sm tracking-[0.3em] font-bold text-lg"
                >
                  {ui.spin.button}
                </button>
              </div>
            )}

            {phase === "rolling" && !result && (
              <div className="flex flex-col items-center gap-3 py-10">
                <div className="text-neon glow-neon text-sm tracking-widest blink">
                  GENERATING A NUMBER YOU HAVEN'T THOUGHT OF...
                </div>
              </div>
            )}

            {phase === "rolling" && result && (
              <ReelTheater
                number={result.attempt.number}
                onDone={() => setPhase("checking")}
              />
            )}

            {phase === "checking" && result && (
              <VerificationMontage
                tier={result.attempt.tier as TierId}
                checks={result.attempt.checks}
                attemptsCount={attemptsCount}
                onDone={() => setPhase("verdict")}
              />
            )}

            {phase === "verdict" && result && (
              <VerdictScreen
                result={result}
                onReset={() => {
                  setResult(null);
                  setPhase("idle");
                }}
                onShowCertificate={() => setShowCertificate(true)}
                showCertificate={showCertificate}
                onCloseCertificate={() => setShowCertificate(false)}
              />
            )}
          </div>
        )}
      </main>

      <footer className="max-w-5xl mx-auto w-full px-4 md:px-8 pb-8">
        <div className="grid md:grid-cols-2 gap-4">
          <Ticker />
          <LuckyLosers gamblerId={id} />
        </div>
        <div className="text-[10px] text-dim text-center mt-6 tracking-widest">
          {ui.site.footer}
        </div>
      </footer>

      {showDeposit && (
        <DepositModal
          gamblerId={id}
          onCredits={(credits) => setWallet((w) => ({ ...w, credits }))}
          onClose={() => setShowDeposit(false)}
        />
      )}
    </div>
  );
}