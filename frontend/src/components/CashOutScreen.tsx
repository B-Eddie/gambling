import { ui } from "../copy.ts";

interface Props {
  credits: number;
  onBack: () => void;
}

export function CashOutScreen({ credits, onBack }: Props) {
  return (
    <div className="panel rounded-sm p-8 max-w-md mx-auto text-center space-y-4">
      <div className="text-err glow-magenta font-bold text-xl tracking-widest">{ui.cashOut.title}</div>
      <div className="text-txt font-bold text-2xl">{ui.cashOut.nothing}</div>
      <div className="text-dim text-sm">{ui.cashOut.balance(credits)}</div>
      <div className="text-dim text-xs">{ui.cashOut.why}</div>
      <button
        onClick={onBack}
        className="border border-neon text-neon hover:bg-neon/10 px-6 py-3 rounded-sm tracking-widest text-sm font-bold"
      >
        {ui.cashOut.back}
      </button>
    </div>
  );
}