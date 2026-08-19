import { ui } from "../copy.ts";

interface Props {
  credits: number;
  freeSpinsUsed: number;
  freeSpinsTotal: number;
  onDeposit: () => void;
  onCashOut: () => void;
}

export function WalletBar({ credits, freeSpinsUsed, freeSpinsTotal, onDeposit, onCashOut }: Props) {
  const spinsLeft = freeSpinsTotal - freeSpinsUsed;
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="panel rounded-sm px-4 py-2 text-sm">
        <span className="text-dim mr-2">{ui.wallet.label}:</span>
        <span className="text-neon glow-neon font-bold">{ui.wallet.credits(credits)}</span>
      </div>
      <div className="panel rounded-sm px-4 py-2 text-sm text-gold glow-gold">
        {spinsLeft > 0 ? ui.wallet.freeSpins(spinsLeft) : ui.site.freeTrialFootnote}
      </div>
      <button
        onClick={onDeposit}
        className="border border-magenta text-magenta hover:bg-magenta/10 px-4 py-2 rounded-sm tracking-widest text-xs font-bold"
      >
        {ui.wallet.deposit}
      </button>
      <button
        onClick={onCashOut}
        className="border border-dim text-dim hover:text-txt hover:border-txt px-4 py-2 rounded-sm tracking-widest text-xs font-bold"
      >
        {ui.wallet.cashOut}
      </button>
    </div>
  );
}