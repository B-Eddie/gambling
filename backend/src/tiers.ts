import { copy } from "./copy.ts";

export type TierId = "ten" | "hundred" | "googol" | "infinity";

export interface Tier {
  id: TierId;
  label: string;
  digits: number | null;
  price: number;
  blurb: string;
  jackpot: boolean;
}

export const TIERS: Record<TierId, Tier> = {
  ten: {
    id: "ten",
    label: "10 DIGITS",
    digits: 10,
    price: 1,
    blurb: "A NUMBER. VERY CHECKABLE. VERY LOSABLE.",
    jackpot: false,
  },
  hundred: {
    id: "hundred",
    label: "100 DIGITS",
    digits: 100,
    price: 25,
    blurb: "TOO BIG FOR THE UNIVERSE TO CHECK. PERFECTLY FINE FOR US TO CHARGE FOR.",
    jackpot: false,
  },
  googol: {
    id: "googol",
    label: "10^100 (~101 DIGITS)",
    digits: 101,
    price: 1000,
    blurb: "A GOOGOL. NAMED BY A NINE-YEAR-OLD. THE UNIVERSE DOES NOT CONTAIN THIS MANY ATOMS. WE CHARGE 1,000 CREDITS FOR IT ANYWAY.",
    jackpot: false,
  },
  infinity: {
    id: "infinity",
    label: "∞ DIGITS",
    digits: null,
    price: 1_000_000,
    blurb: "THE JACKPOT. NOBODY HAS EVER AFFORDED IT. NOBODY EVER WILL. THE ODDS ARE ∞ TO 1.",
    jackpot: true,
  },
};

export const TIER_IDS = Object.keys(TIERS) as TierId[];

export function getTier(id: string): Tier | null {
  return (TIERS as Record<string, Tier>)[id] ?? null;
}

export function tierCopy(tier: Tier): string {
  return `${tier.label} — ${tier.price.toLocaleString("en-US")} CREDITS`;
}

export const tierCopyBlurb = copy.tiers.hint;