import { ui, tiers, type TierId } from "../copy.ts";

interface Props {
  selected: TierId;
  onSelect: (tier: TierId) => void;
  disabled: boolean;
}

export function TierPicker({ selected, onSelect, disabled }: Props) {
  return (
    <div>
      <div className="text-dim text-xs tracking-widest mb-3">{ui.tiers.pick}</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {tiers.map((t) => {
          const active = selected === t.id;
          return (
            <button
              key={t.id}
              onClick={() => !disabled && onSelect(t.id)}
              disabled={disabled}
              className={`panel panel-hover rounded-sm px-3 py-3 text-left transition-colors ${
                active ? "border-neon" : ""
              } ${disabled ? "opacity-40 pointer-events-none" : ""}`}
            >
              <div className={`text-sm font-bold tracking-widest ${active ? "text-neon glow-neon" : "text-txt"}`}>
                {t.id === "infinity" ? <span className="text-gold glow-gold">{t.label}</span> : t.label}
              </div>
              <div className="text-xs text-gold mt-1">{t.price.toLocaleString("en-US")} CREDITS</div>
              <div className="text-[10px] text-dim mt-1 leading-snug">{t.blurb}</div>
            </button>
          );
        })}
      </div>
      <div className="text-[10px] text-dim mt-2">{ui.tiers.hint}</div>
    </div>
  );
}