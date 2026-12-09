import type { CreditCard, RewardRule, Source, SpendCategory } from "@/lib/types";

/*
 * Verification pass 4 (10 Dec 2026): headline reward rates for catalogue cards that had none,
 * from CardAdvisor's per-issuer tables (Tier 3 → "reported"). Only categories that map cleanly
 * onto our spend buckets are filled; brand-specific accelerators with unknown caps are left out
 * rather than guessed. Existing verified fees/forex are never overwritten.
 */
const D = "2026-12-10";
const R = "reported" as const;
const ca = (id: string, title: string, url: string): Source => ({ id, title: `CardAdvisor — ${title}`, url, tier: 3, accessed: D, fields: ["reward rates", "fees", "forex"] });
const SRC = {
  icici: ca("ca-icici", "ICICI Bank credit cards", "https://cardadvisor.in/banks/icici-bank-credit-cards"),
  axis: ca("ca-axis", "Axis Bank credit cards", "https://cardadvisor.in/banks/axis-bank-credit-cards"),
  hdfc: ca("ca-hdfc-list", "HDFC Bank credit cards", "https://cardadvisor.in/banks/hdfc-bank-credit-cards"),
  kotak: ca("ca-kotak-list", "Kotak credit cards", "https://cardadvisor.in/banks/kotak-mahindra-bank-credit-cards"),
  indusind: ca("ca-indusind", "IndusInd Bank credit cards", "https://cardadvisor.in/banks/indusind-bank-credit-cards"),
  amex: ca("ca-amex", "American Express credit cards", "https://cardadvisor.in/banks/american-express-credit-cards"),
  au: ca("ca-au-list", "AU Small Finance Bank credit cards", "https://cardadvisor.in/banks/au-small-finance-bank-credit-cards"),
  rbl: ca("ca-rbl", "RBL Bank credit cards", "https://cardadvisor.in/banks/rbl-bank-credit-cards"),
  sbiPrime: ca("ca-sbi-prime", "SBI Card PRIME", "https://cardadvisor.in/cards/sbi-prime"),
  sbiMiles: ca("ca-sbi-miles", "SBI Card MILES review 2026", "https://cardadvisor.in/articles/sbi-card-miles-credit-card-review-2026"),
  sbiMilesElite: ca("ca-sbi-miles-elite", "SBI Card Miles Elite review 2026", "https://cardadvisor.in/articles/sbi-miles-elite-review-2026"),
};

const EVERYDAY: SpendCategory[] = ["amazon", "flipkart", "onlineShopping", "grocery", "dining", "travel", "offline", "foodDelivery"];
const ONLINE: SpendCategory[] = ["amazon", "flipkart", "onlineShopping", "foodDelivery"];

interface Spec {
  src: Source;
  base?: number;
  cats?: [SpendCategory[], number, string?][];
  forex?: number;
  income?: number; // annual
  zero?: SpendCategory[];
  note?: string;
}

function apply(c: CreditCard, s: Spec): CreditCard {
  const rules: Partial<Record<SpendCategory, RewardRule>> = { ...c.rewards.rules };
  if (s.base !== undefined) for (const k of EVERYDAY) if (!rules[k]) rules[k] = { rate: s.base, label: `~${s.base}% base`, verification: R };
  for (const [keys, rate, label] of s.cats ?? []) for (const k of keys) rules[k] = { rate, label: label ?? `~${rate}%`, verification: R };
  for (const k of s.zero ?? []) rules[k] = { rate: 0, label: "Excluded" };
  const hasRules = Object.keys(rules).length > 0;
  return {
    ...c,
    fees: { ...c.fees, forexMarkup: c.fees.forexMarkup ?? s.forex ?? null },
    eligibility: { ...c.eligibility, minIncomeAnnual: c.eligibility.minIncomeAnnual ?? s.income ?? null },
    rewards: {
      ...c.rewards,
      rules,
      // Rates above are already in % value back, so the point value is implied.
      pointValue: c.rewards.pointValue ?? (hasRules ? 1 : null),
      pointValueBasis: c.rewards.pointValue != null ? c.rewards.pointValueBasis : "Rates shown as % value back, as reported by CardAdvisor.",
      pointValueVerification: c.rewards.pointValue != null ? c.rewards.pointValueVerification : R,
    },
    drawbacks: s.note ? [...new Set([...c.drawbacks.filter((d) => !d.startsWith("Full reward table not yet verified")), s.note])] : c.drawbacks.filter((d) => !d.startsWith("Full reward table not yet verified")),
    sources: [...c.sources, s.src],
    notVerified: c.notVerified.filter((x) => !(x === "Category reward rates" && hasRules) && !(x === "Forex markup" && (c.fees.forexMarkup ?? s.forex) != null) && !(x === "Income eligibility" && (c.eligibility.minIncomeAnnual ?? s.income) != null)),
  };
}

const UTIL: SpendCategory[] = ["utilities", "insurance"];
const specs: Record<string, Spec> = {
  // ICICI
  "icici-emeralde": { src: SRC.icici, base: 1.6, cats: [[["grocery", ...UTIL], 0.4]], forex: 2, income: 1800000 },
  "icici-emeralde-private": { src: SRC.icici, base: 1.8, cats: [[["grocery", "education", ...UTIL], 1.8]], forex: 2 },
  "icici-times-black": { src: SRC.icici, cats: [[["international"], 1], [["education", ...UTIL], 0.8]], forex: 1.49, income: 2400000 },
  "icici-sapphiro": { src: SRC.icici, cats: [[["international"], 1], [["grocery"], 0.5], [UTIL, 0.25]], forex: 3.5, income: 900000 },
  "icici-rubyx": { src: SRC.icici, cats: [[["international"], 1], [["grocery"], 0.5], [UTIL, 0.25]], forex: 3.5, income: 900000 },
  "icici-coral": { src: SRC.icici, base: 0.5, cats: [[["grocery", ...UTIL], 0.25]], forex: 3.5, income: 240000 },
  "icici-expressions": { src: SRC.icici, base: 0.75, cats: [[["grocery", ...UTIL], 0.25]], forex: 3.5 },
  "icici-hpcl-coral": { src: SRC.icici, base: 0.5, cats: [[["fuel"], 2.5, "~2.5% at HPCL"], [["grocery", ...UTIL], 0.25]], forex: 3.5, income: 240000 },
  "icici-platinum-chip": { src: SRC.icici, base: 0.5, cats: [[["grocery", ...UTIL], 0.25]], forex: 3.5, income: 240000 },
  "icici-adani-one-signature": { src: SRC.icici, cats: [[["international"], 2], [UTIL, 0.5]], forex: 3.5, income: 900000 },
  // Axis
  "axis-magnus": { src: SRC.axis, base: 2.4, cats: [[["rent"], 2.4]], forex: 2, income: 2400000, note: "Rates assume EDGE points transferred to travel partners" },
  "axis-rewards": { src: SRC.axis, base: 0.32, forex: 3.5 },
  "axis-my-zone": { src: SRC.axis, base: 0.4, forex: 3.5 },
  "axis-neo": { src: SRC.axis, base: 0.1, forex: 3.5 },
  "axis-freecharge-plus": { src: SRC.axis, base: 1, forex: 3.5 },
  "axis-indianoil": { src: SRC.axis, cats: [[["fuel"], 4, "~4% at IndianOil"]], forex: 3.5 },
  "axis-shoppers-stop": { src: SRC.axis, base: 0.5, forex: 3.5 },
  "axis-flipkart-super-elite": { src: SRC.axis, base: 1, forex: 3.5 },
  "axis-samsung-signature": { src: SRC.axis, base: 1, forex: 3.5 },
  "axis-fibe": { src: SRC.axis, cats: [[["dining", "travel"], 3]], forex: 3.5 },
  "axis-select": { src: SRC.axis, cats: [[["grocery"], 2]], forex: 3.5, income: 600000 },
  // HDFC
  "hdfc-swiggy-ornge": { src: SRC.hdfc, base: 1, cats: [[["foodDelivery"], 5, "5% on Swiggy (cap not verified)"]], forex: 3.5, income: 240000 },
  "hdfc-moneyback-plus": { src: SRC.hdfc, base: 0.2, cats: [[["amazon", "flipkart", "foodDelivery"], 2, "10X partner brands"]], forex: 3.5, income: 240000 },
  "hdfc-pixel-play": { src: SRC.hdfc, base: 1, forex: 3.5, income: 300000 },
  "hdfc-pixel-go": { src: SRC.hdfc, base: 1, forex: 3.5, income: 144000 },
  "hdfc-irctc": { src: SRC.hdfc, base: 1, forex: 3.5, income: 300000 },
  "hdfc-tata-neu-plus": { src: SRC.hdfc, base: 1, cats: [[["grocery", "onlineShopping"], 2]], forex: 3.5, income: 300000 },
  "hdfc-phonepe-ultimo": { src: SRC.hdfc, base: 1, forex: 3.5, income: 300000 },
  "hdfc-phonepe-uno": { src: SRC.hdfc, base: 1, forex: 3.5, income: 300000 },
  "hdfc-shoppers-stop": { src: SRC.hdfc, base: 1, forex: 3.5, income: 240000 },
  "hdfc-shoppers-stop-black": { src: SRC.hdfc, base: 2, forex: 3.5, income: 840000 },
  // Kotak
  "kotak-zen": { src: SRC.kotak, base: 0.83, cats: [[ONLINE, 1.67]], forex: 3.5, income: 480000 },
  "kotak-cashback-plus-prime": { src: SRC.kotak, base: 0.5, cats: [[["foodDelivery"], 5, "5% online food (cap not verified)"], [["fuel"], 3]], forex: 3.5 },
  "kotak-air-plus-prime": { src: SRC.kotak, base: 2, forex: 2 },
  "kotak-air-plus": { src: SRC.kotak, base: 1, forex: 3.5 },
  "kotak-indianoil": { src: SRC.kotak, cats: [[["fuel"], 4, "~4% at IndianOil"], [["grocery", "dining"], 2]], forex: 3.5 },
  "kotak-league-platinum": { src: SRC.kotak, base: 0.27, forex: 3.5, income: 500000 },
  // IndusInd
  "indusind-legend": { src: SRC.indusind, base: 0.65, forex: 1.8 },
  "indusind-pinnacle": { src: SRC.indusind, cats: [[["onlineShopping", "amazon", "flipkart"], 1.88]], forex: 3.5, income: 1000000 },
  "indusind-eazydiner-platinum": { src: SRC.indusind, base: 0.4, forex: 3.5, note: "Main value is the 20% PayEazy dining discount, not points" },
  "indusind-eazydiner": { src: SRC.indusind, cats: [[["travel", "onlineShopping"], 1]], forex: 3.5, note: "Main value is the 25% PayEazy dining discount, not points" },
  "indusind-platinum-visa": { src: SRC.indusind, base: 0.4, forex: 3.5 },
  "indusind-platinum-rupay": { src: SRC.indusind, base: 0.7, forex: 3.5 },
  "indusind-platinum-aura-edge": { src: SRC.indusind, cats: [[["dining"], 1.6]], forex: 3.5 },
  "indusind-avios": { src: SRC.indusind, cats: [[["international"], 3], [["travel"], 2.5, "~2.5% on BA / Qatar"]], forex: 3.5 },
  // AmEx
  "amex-platinum-travel": { src: SRC.amex, base: 1, forex: 3.5, income: 600000 },
  "amex-platinum-reserve": { src: SRC.amex, base: 1, forex: 3.5, income: 600000 },
  "amex-smartearn": { src: SRC.amex, base: 1, forex: 3.5, income: 450000, note: "10X partner rates (Flipkart, Uber, Zomato…) not modelled" },
  // AU
  "au-zenith": { src: SRC.au, cats: [[["dining", "grocery", "international"], 1.25]] },
  "au-ananta": { src: SRC.au, cats: [[["onlineShopping", "amazon", "flipkart", "dining", "travel"], 1.25]], forex: 3.49 },
  "au-ixigo": { src: SRC.au, base: 0.63, forex: 0 },
  "au-laksya": { src: SRC.au, cats: [[["grocery"], 1.25]], forex: 3.49 },
  "au-xcite-ace": { src: SRC.au, base: 2, forex: 3.49 },
  "au-xcite-ultra": { src: SRC.au, cats: [[ONLINE, 2]], forex: 3.49 },
  "au-prathama": { src: SRC.au, base: 0.25, forex: 3.49 },
  "au-spont": { src: SRC.au, base: 1, forex: 3.49 },
  "au-tejas": { src: SRC.au, base: 0.25, forex: 3.49 },
  "au-paytm": { src: SRC.au, base: 1, forex: 3.49, income: 300000 },
  "au-kosmo": { src: SRC.au, base: 1, forex: 3.49 },
  "au-instapay": { src: SRC.au, base: 1, cats: [[["upi"], 1]], forex: 3.49 },
  // RBL
  "rbl-world-safari": { src: SRC.rbl, cats: [[["travel"], 1.25]], forex: 0 },
  "rbl-platinum-maxima-plus": { src: SRC.rbl, cats: [[["dining", "grocery", "international"], 2.5]], forex: 3.5 },
  "rbl-cookies": { src: SRC.rbl, cats: [[["onlineShopping", "amazon", "flipkart"], 1]], forex: 3.5, note: "10% on Zomato, Myntra and Uber not modelled" },
  // SBI
  "sbi-card-prime": { src: SRC.sbiPrime, base: 0.5, cats: [[["dining", "grocery"], 2.5, "10X (10 RP / ₹100)"]], forex: 3.5, zero: ["fuel"] },
  "sbi-miles": { src: SRC.sbiMiles, cats: [[["travel"], 1, "2 Travel Credits / ₹200"]] },
  "sbi-miles-elite": { src: SRC.sbiMilesElite, cats: [[["travel"], 3, "6 Travel Credits / ₹200"]], forex: 1.99 },
};

export const patches4: Record<string, (c: CreditCard) => CreditCard> = Object.fromEntries(Object.entries(specs).map(([slug, s]) => [slug, (c: CreditCard) => apply(c, s)]));
