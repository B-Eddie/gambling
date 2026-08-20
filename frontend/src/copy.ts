export const ui = {
  site: {
    title: "THEOREM CASINO",
    tagline: "THE ONLY CASINO WHERE THE HOUSE ALWAYS WINS AND THE ODDS ARE 100%",
    welcome:
      "WELCOME, GAMBLER. NOBODY HAS EVER WON. STATISTICALLY, YOU WON'T EITHER.",
    freeTrial: "FREE TRIAL: 5 SPINS*",
    freeTrialFootnote: "*UNENFORCEABLE, WE KNOW",
    footer:
      "NOT AFFILIATED WITH ANY ACTUAL MATHEMATICS, CASINO, OR PRIZE COMMITTEE. ALL NUMBERS ARE GENERATED AND IMMEDIATELY FORGOTTEN.",
    gambler: (id: string) => `GAMBLER #${id}`,
  },
  tiers: {
    pick: "CHOOSE YOUR NUMBER SIZE",
    hint: "BIGGER NUMBERS ARE MORE LIKELY TO BE IMPORTANT. THIS IS A LIE. ALL NUMBERS ARE EQUALLY UNIMPORTANT.",
  },
  spin: {
    button: "SPIN THE NUMBER",
    spinning: "SPINNING...",
    newNumber: "NEW NUMBER",
    chooseFirst: "CHOOSE A NUMBER SIZE TO BEGIN",
  },
  montage: {
    heading: "RUNNING THE GREATEST CHECKS IN MATHEMATICS",
    progress: "PROGRESS: IRREVERSIBLE",
    verdict: "VERDICT IMMINENT",
    interjections: [
      "A MATHEMATICIAN LOOKED AT YOUR NUMBER. IT WAS FINE.",
      "THE CHECK ENGINEERS ARE CONFIDENT.",
      "YOUR NUMBER HAS BEEN ADDED TO THE BOTTOM OF THE PILE.",
      "PLEASE DO NOT CLOSE YOUR BROWSER. NOT THAT IT MATTERS. THE RESULT IS ALREADY KNOWN.",
    ],
    escalation: [
      { after: 3, name: "THE GILBREATH CONJECTURE", note: "(ABOUT DIFFERENCES OF PRIMES. STILL STANDING.)" },
      { after: 6, name: "THE STOCK MARKET", note: "(UNRELATED. INCLUDED FOR DRAMA.)" },
      { after: 10, name: "THE ABC CONJECTURE", note: "(PROVEN ONCE, DISPUTED FOREVER. WE CHECKED ANYWAY.)" },
      { after: 15, name: "BROCARD'S CONJECTURE", note: "(FOUR PRIMES BETWEEN SQUARES. UNPROVEN.)" },
    ],
    wait: "THIS MAY TAKE A MOMENT. THE MATH DOES NOT CARE ABOUT YOUR MOMENT.",
    done: "ALL CHECKS COMPLETE. NONE SURPRISING.",
  },
  wallet: {
    credits: (n: number) => `${n.toLocaleString("en-US")} CREDITS`,
    freeSpins: (n: number) => `${n} FREE SPINS LEFT`,
    deposit: "DEPOSIT",
    cashOut: "CASH OUT",
    label: "YOUR WALLET",
  },
  deposit: {
    title: "FAKE CHECKOUT",
    sub: "THIS FORM LOOKS REAL. IT IS NOT. THERE IS NO PAYMENT. THERE HAS NEVER BEEN A PAYMENT.",
    cardNumber: "CARD NUMBER",
    cardExpiry: "EXPIRY",
    cardCvv: "CVV",
    cardName: "NAME ON CARD",
    placeholderCard: "4000 0000 0000 0002 — EVERY CARD IS A TEST CARD",
    placeholderName: "I. M. A. NUMBER",
    submit: "PAY 100 CREDITS",
    processing: "PROCESSING YOUR IMAGINARY PAYMENT...",
    declined: "YOUR CARD WAS DECLINED FOR BEING IMAGINARY.",
    granted: "BUT WE HAVE NO WAY TO VERIFY THAT. CREDITS GRANTED ANYWAY. THANK YOU FOR YOUR IMAGINARY PAYMENT.",
    close: "THANK YOU FOR YOUR BUSINESS",
  },
  cashOut: {
    title: "CASH OUT",
    nothing: "THERE IS NOTHING TO CASH OUT.",
    balance: (n: number) =>
      `YOUR BALANCE IS ${n.toLocaleString("en-US")} CREDITS. CREDITS ARE NOT MONEY. THEY ARE VIBES.`,
    why: "THERE IS NO CASH-OUT BUTTON FOR A REASON.",
    back: "BACK TO THE NUMBERS",
  },
  ticker: {
    heading: "LIVE HOUSE STATISTICS",
    wins: "WINS: 0",
    winsExplain: "THIS NUMBER HAS NEVER CHANGED. IT NEVER WILL.",
    checkedToday: "NUMBERS CHECKED TODAY",
    allTime: "NUMBERS CHECKED (ALL TIME)",
    incinerated: "CREDITS INCINERATED",
    biggest: "BIGGEST NUMBER EVER CHECKED",
  },
  losers: {
    heading: "LADDER OF LOSERS",
    empty: "NO LOSERS YET. THE LADDER AWAITS ITS FIRST FAILURE.",
    you: "YOU",
  },
  verdict: {
    heading: "FINAL VERDICT",
    certificate: "VIEW CERTIFICATE",
    prize: "PRIZE: $1,000,000 (UNCLAIMED, AS ALWAYS)",
    tryAgain: "SPIN ANOTHER NUMBER",
    nearMiss: "SO CLOSE. THE NUMBER WAS ALMOST THE COUNTEREXAMPLE. IT WAS OFF BY EVERYTHING.",
    charged: "THE HOUSE THANKS YOU FOR YOUR PATRONAGE.",
  },
  cert: {
    title: "CERTIFICATE OF UNCLAIMED PRIZE",
    body:
      "THIS IS TO CERTIFY THAT THE NUMBER ON THIS CERTIFICATE WAS SUBJECTED TO THE GREATEST CHECKS IN MATHEMATICS AND FAILED TO DISPROVE ANY OF THEM.",
    line: "CONGRATULATIONS. YOU HAVE DISPROVEN NOTHING.",
    signed: "THE HOUSE",
    issue: (n: string) => `ISSUED TO GAMBLER #${n}. VALUE: $0.00. PRICELESS AS A WARNING.`,
    download: "DOWNLOAD CERTIFICATE (PNG)",
    back: "BACK TO THE CASINO",
    share: "SHARE THIS CERTIFICATE",
    deepLink: "LIVE CERTIFICATE URL:",
    notFound: "THAT SPIN DOES NOT EXIST. OR IT NEVER HAPPENED.",
  },
  errors: {
    generic: "SOMETHING WENT WRONG. THE HOUSE APOLOGIZES. THE NUMBER DOES NOT.",
  },
} as const;

export const tiers = [
  { id: "ten", label: "10 DIGITS", price: 1, blurb: "VERY CHECKABLE. VERY LOSABLE." },
  { id: "hundred", label: "100 DIGITS", price: 25, blurb: "TOO BIG FOR THE UNIVERSE TO CHECK. FINE FOR US TO CHARGE FOR." },
  { id: "googol", label: "10^100", price: 1000, blurb: "A GOOGOL. NAMED BY A NINE-YEAR-OLD. WE CHARGE 1,000 CREDITS." },
  { id: "infinity", label: "∞ DIGITS", price: 1_000_000, blurb: "THE JACKPOT. NOBODY HAS EVER AFFORDED IT. THE ODDS ARE ∞ TO 1." },
] as const;

export type TierId = (typeof tiers)[number]["id"];