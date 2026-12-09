import type { CardCategory, CardChange, CreditCard, Source } from "@/lib/types";
import { lite } from "./catalog";
import { newCards2, patches2 } from "./updates2";
import { newCards3, patches3 } from "./updates3";
import { patches4 } from "./updates4";

/*
 * Verification pass 1 (8 Dec 2026) — fields filled from CardAdvisor (Tier 3, reputable comparison site).
 * Values that come only from a comparison site are marked "reported". Where a comparison site disagrees
 * with an issuer listing, both are kept and a conflict is shown on the card page.
 */
const D = "2026-12-08";
const ca = (id: string, title: string, url: string, fields: string[]): Source => ({ id, title: `CardAdvisor — ${title}`, url, tier: 3, accessed: D, fields });

const S = {
  iciciLadder: ca("ca-icici-ladder", "ICICI credit card ladder 2026", "https://cardadvisor.in/articles/icici-credit-card-ladder-guide", ["fees"]),
  sapphiro: ca("ca-sapphiro", "ICICI Sapphiro", "https://cardadvisor.in/cards/icici-sapphiro", ["fees", "waiver", "forex", "income", "2026 changes"]),
  emeralde: ca("ca-emeralde", "ICICI Emeralde (Metal)", "https://cardadvisor.in/cards/icici-emeralde", ["fees", "waiver", "forex", "income", "lounge", "earn"]),
  emPrivate: ca("ca-em-private", "ICICI Emeralde Private Metal", "https://cardadvisor.in/cards/icici-emeralde-private", ["fees", "waiver", "forex", "lounge"]),
  lounges: ca("ca-lounges", "Airport lounge access guide 2026", "https://cardadvisor.in/articles/airport-lounge-access-india-guide", ["lounge"]),
  timesBlack: ca("ca-times-black", "Times Black ICICI review 2026", "https://cardadvisor.in/articles/times-black-icici-credit-card-review-2026", ["fees", "waiver", "lounge"]),
  travel: ca("ca-travel", "Best travel credit cards 2026", "https://cardadvisor.in/articles/best-travel-credit-cards-india-2026", ["fees", "forex", "lounge", "earn"]),
  rubyxCmp: ca("ca-rubyx", "Rubyx vs Sapphiro", "https://cardadvisor.in/compare/icici-rubyx-vs-icici-sapphiro", ["fees"]),
  axisList: ca("ca-axis", "Axis Bank credit cards 2026", "https://cardadvisor.in/banks/axis-bank-credit-cards", ["fees", "waiver", "status", "ACE rates"]),
  axisLadder: ca("ca-axis-ladder", "Axis credit card ladder 2026", "https://cardadvisor.in/articles/axis-credit-card-ladder-guide", ["fees", "status"]),
  ace: ca("ca-ace", "Axis ACE", "https://cardadvisor.in/cards/axis-ace", ["fees", "waiver", "forex", "caps"]),
  horizon: ca("ca-horizon", "Axis Horizon", "https://cardadvisor.in/cards/axis-horizon", ["lounge"]),
  magnus: ca("ca-magnus", "Axis Magnus review 2026", "https://cardadvisor.in/articles/axis-magnus-credit-card-review-2026", ["fees", "waiver", "lounge", "milestones"]),
  privilege: ca("ca-privilege", "Axis Privilege", "https://cardadvisor.in/cards/axis-privilege", ["fees", "waiver", "earn", "lounge", "forex", "income"]),
  accor: ca("ca-accor", "Accor ALL transfer guide 2026", "https://cardadvisor.in/programs/accor-all", ["transfer partners", "Atlas status"]),
  indusind: ca("ca-indusind", "IndusInd Bank credit cards 2026", "https://cardadvisor.in/banks/indusind-bank-credit-cards", ["fees", "point values", "Legend changes"]),
  pinnacle: ca("ca-pinnacle", "IndusInd Pinnacle", "https://cardadvisor.in/cards/indusind-pinnacle", ["fees", "earn", "income"]),
  tiger: ca("ca-tiger", "IndusInd Tiger review 2026", "https://cardadvisor.in/articles/indusind-bank-tiger-credit-card-review-2026", ["fees", "lounge", "forex", "earn"]),
  dining: ca("ca-dining", "Best credit cards for dining 2026", "https://cardadvisor.in/best-cards/dining", ["fees", "dining cashback"]),
  avios: ca("ca-avios", "Best travel cards — recent changes", "https://cardadvisor.in/best-cards/travel", ["Avios milestones"]),
  fintech: ca("ca-fintech", "Fintech & app-based credit cards", "https://cardadvisor.in/banks/fintech-credit-cards", ["CRED IndusInd", "Tiger"]),
};

type Patch = (c: CreditCard) => CreditCard;
const R = "reported" as const;
const chg = (date: string, title: string, current: string, impact: CardChange["impact"], sourceId: string, previous?: string, upcoming?: boolean): CardChange => ({ date, title, current, previous, impact, sourceId, verification: R, upcoming });
const drop = (list: string[], ...items: string[]) => list.filter((x) => !items.includes(x));
const withCats = (c: CreditCard, add: CardCategory[] = [], remove: CardCategory[] = []) => [...new Set([...c.categories.filter((x) => !remove.includes(x)), ...add])];

const patches: Record<string, Patch> = {
  // ───── ICICI ─────
  "icici-coral": (c) => ({ ...c, summary: "ICICI's entry-mid card at ₹500 a year (reported).", fees: { ...c.fees, joining: 500, annual: 500 }, sources: [...c.sources, S.iciciLadder], notVerified: drop(c.notVerified, "Annual fee") }),
  "icici-rubyx": (c) => ({ ...c, summary: "₹2,000 mid-tier ICICI card with 2 domestic lounge visits a quarter, gated on spend (reported).", fees: { ...c.fees, joining: 2000, annual: 2000 }, lounge: { domesticPerYear: 8, internationalPerYear: null, condition: "2 per quarter, subject to ICICI's quarterly spend gate", verification: R }, sources: [...c.sources, S.rubyxCmp, S.lounges], notVerified: drop(c.notVerified, "Annual fee", "Lounge access") }),
  "icici-sapphiro": (c) => ({
    ...c,
    summary: "₹3,500 premium ICICI card, waived at ₹6 lakh. The 2026 devaluation gated lounges (₹75,000/quarter) and stripped earning on fuel, rent and wallets (reported).",
    fees: { ...c.fees, joining: 3500, annual: 3500, waiverSpend: 600000, forexMarkup: 3.5 },
    eligibility: { ...c.eligibility, minIncomeAnnual: 900000, incomeNote: "₹75,000 a month (salaried), reported." },
    lounge: { domesticPerYear: 16, internationalPerYear: 2, condition: "4 domestic per quarter on ₹75,000 spend in the quarter; 2 international a year via Priority Pass", verification: R },
    drawbacks: ["Lounge and movie benefits now spend-gated (₹75k / ₹25k a quarter)", "No points on fuel, rent and wallet loads; utility, insurance and grocery earn capped per cycle", "Modest ~0.5–1% reward rate"],
    sources: [...c.sources, S.sapphiro, S.lounges],
    notVerified: drop(c.notVerified, "Annual fee", "Forex markup", "Income eligibility", "Lounge access"),
  }),
  "icici-emeralde": (c) => ({
    ...c,
    summary: "ICICI's metal 'almost-flagship': 4 RP per ₹100, unlimited domestic and international lounges, 2% forex. ₹12,000 fee waived at ₹10 lakh (reported).",
    keyBenefits: ["4 reward points per ₹100", "Unlimited domestic lounges + international Priority Pass, exempt from the ₹75k/quarter gate", "2% forex markup"],
    fees: { ...c.fees, joining: 12000, annual: 12000, waiverSpend: 1000000, forexMarkup: 2 },
    eligibility: { ...c.eligibility, minIncomeAnnual: 1800000, incomeNote: "₹1.5 lakh a month (salaried), reported." },
    lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: "Priority Pass for international", verification: R },
    sources: [...c.sources, S.emeralde],
    notVerified: drop(c.notVerified, "Annual fee", "Forex markup", "Income eligibility", "Lounge access"),
  }),
  "icici-times-black": (c) => ({ ...c, summary: "₹20,000 super-premium metal card built around entertainment access and unlimited lounges; fee waived at ₹25 lakh; ~0.8% rewards (reported).", fees: { ...c.fees, joining: 20000, annual: 20000, waiverSpend: 2500000 }, lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: null, verification: R }, sources: [...c.sources, S.timesBlack], notVerified: drop(c.notVerified, "Annual fee", "Lounge access") }),
  "icici-makemytrip": (c) => ({
    ...c,
    summary: "₹999 travel co-brand, waived at ₹3 lakh: 6% back in myCash on MakeMyTrip hotels, 3% on flights, no forex markup from 10 Nov 2026 (reported).",
    keyBenefits: ["6% myCash on MakeMyTrip hotels, 3% on flights — no cap", "₹1,000 MakeMyTrip voucher on joining and each renewal, plus MMTBLACK Gold", "No forex markup from 10 Nov 2026", "8 domestic lounges (₹75,000/quarter spend) + 1 international"],
    fees: { ...c.fees, joining: 999, annual: 999, waiverSpend: 300000, forexMarkup: 0 },
    lounge: { domesticPerYear: 8, internationalPerYear: 1, condition: "Domestic needs ₹75,000 spend in the quarter", verification: R },
    rewards: { ...c.rewards, currency: "MakeMyTrip myCash", pointValue: 1, pointValueBasis: "myCash used on MakeMyTrip (reported).", pointValueVerification: R, rules: { travel: { rate: 3, label: "3% on MakeMyTrip flights (hotels 6%)", note: "Assumes bookings on MakeMyTrip.", verification: R }, international: { rate: 0, label: "No myCash on spend abroad outside MakeMyTrip" } } },
    changes: [chg("2026-11-10", "Forex markup and DCC fee removed", "0% forex; no myCash on foreign spends outside MakeMyTrip", "positive", "ca-travel")],
    sources: [...c.sources, S.travel],
    notVerified: drop(c.notVerified, "Annual fee", "Forex markup", "Lounge access"),
  }),

  // ───── Axis ─────
  "axis-ace": (c) => ({
    ...c,
    status: "not-accepting",
    summary: "Closed to new applicants. Existing holders: 5% on Google Pay utility bills and 4% on Swiggy/Zomato/Ola (shared ₹500/cycle cap), uncapped 1.5% elsewhere; ₹499 fee waived at ₹2 lakh (reported).",
    fees: { ...c.fees, joining: 499, annual: 499, waiverSpend: 200000, forexMarkup: 3.5 },
    rewards: {
      ...c.rewards, pointValue: 1, pointValueBasis: "Direct cashback.", pointValueVerification: R,
      rules: {
        utilities: { rate: 5, label: "5% via Google Pay", capGroup: "acc", verification: R, note: "Assumes bills paid via Google Pay." },
        foodDelivery: { rate: 4, label: "4% Swiggy / Zomato", capGroup: "acc", verification: R },
        amazon: { rate: 1.5, verification: R }, flipkart: { rate: 1.5, verification: R }, onlineShopping: { rate: 1.5, verification: R },
        grocery: { rate: 1.5, verification: R }, dining: { rate: 1.5, verification: R }, travel: { rate: 1.5, verification: R }, offline: { rate: 1.5, verification: R },
        rent: { rate: 0, label: "Excluded" },
      },
      capGroups: { acc: { monthlyCap: 500, label: "5% + 4% categories: ₹500 / billing cycle combined" } },
    },
    drawbacks: ["No longer open to new applicants", "Headline 5%/4% categories share a single ₹500/cycle cap"],
    sources: [...c.sources, S.ace, S.axisList],
    notVerified: drop(c.notVerified, "Category reward rates", "Forex markup"),
  }),
  "axis-select": (c) => ({ ...c, summary: "₹3,000 mid-tier Axis card, waived at ₹8 lakh (reported).", fees: { ...c.fees, joining: 3000, annual: 3000, waiverSpend: 800000 }, sources: [...c.sources, S.axisList], notVerified: drop(c.notVerified, "Annual fee") }),
  "axis-horizon": (c) => ({
    ...c,
    summary: "₹3,000 travel card (no waiver): 5% in EDGE Miles on Travel EDGE and airline bookings, 2% elsewhere, and up to 32 domestic + 8 international lounges with no spend rule (reported).",
    fees: { ...c.fees, waiverNote: "No spend-based waiver.", forexMarkup: 3.5 },
    lounge: { domesticPerYear: 32, internationalPerYear: 8, condition: "6–8 domestic per quarter; no spend gate", verification: R },
    rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "EDGE Mile valued at ₹1 (as on Atlas).", pointValueVerification: R, rules: { travel: { rate: 5, label: "5 EM / ₹100 on Travel EDGE & airlines", verification: R, note: "OTAs and hotels booked direct earn the base 2%." }, amazon: { rate: 2, verification: R }, flipkart: { rate: 2, verification: R }, onlineShopping: { rate: 2, verification: R }, grocery: { rate: 2, verification: R }, dining: { rate: 2, verification: R }, offline: { rate: 2, verification: R }, foodDelivery: { rate: 2, verification: R } } },
    changes: [...c.changes, chg("2026-09-25", "Accor restored as a transfer partner", "Accor at 2:1", "positive", "ca-accor", "Removed in April 2026")],
    sources: [...c.sources, S.horizon, S.travel, S.accor],
    notVerified: drop(c.notVerified, "Category reward rates", "Forex markup", "Lounge access"),
  }),
  "axis-magnus": (c) => ({
    ...c,
    fees: { ...c.fees, waiverSpend: 2500000, forexMarkup: 2 },
    lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: "Domestic needs ₹50,000 spend in the previous 3 months; Priority Pass international + 4 guest visits a year", verification: R },
    drawbacks: ["₹25 lakh spend to waive the fee", "Milestone benefits discontinued (April 2026)", "~1.2–2% real-world value after devaluations"],
    changes: [...c.changes, chg("2026-04-02", "Milestone benefits discontinued", "Spend only counts toward the ₹25 lakh fee waiver", "negative", "ca-magnus")],
    sources: [...c.sources, S.magnus, S.lounges],
    notVerified: drop(c.notVerified, "Forex markup", "Lounge access"),
  }),
  "axis-privilege": (c) => ({
    ...c,
    summary: "Flat ~1% (10 EDGE points per ₹200), 10,000-point milestone at ₹2.5 lakh and 2 domestic lounges a quarter. CardAdvisor lists a ₹1,500 fee waived at ₹5 lakh; Axis's listing shows a 'Lifetime free' badge.",
    fees: { ...c.fees, joining: 1500, annual: 1500, lifetimeFree: false, waiverSpend: 500000, forexMarkup: 3.5, waiverNote: "₹5 lakh annual spend (reported). Axis listing badge says 'Lifetime free' — may be an acquisition offer." },
    categories: withCats(c, [], ["lifetime-free"]),
    eligibility: { ...c.eligibility, minIncomeAnnual: 600000, incomeNote: "₹50,000 a month, reported." },
    lounge: { domesticPerYear: 8, internationalPerYear: null, condition: "2 per quarter", verification: R },
    rewards: { ...c.rewards, pointValue: 0.2, pointValueBasis: "≈ ₹0.20 per EDGE Reward Point (reported).", pointValueVerification: R, rules: Object.fromEntries((["amazon", "flipkart", "onlineShopping", "grocery", "dining", "travel", "offline", "foodDelivery", "international"] as const).map((k) => [k, { rate: 1, label: "10 EDGE RP / ₹200", verification: R }])) },
    milestones: [{ spend: 250000, period: "year", value: 2000, label: "10,000 EDGE points at ₹2.5 lakh (≈₹2,000)", verification: "estimate" }],
    conflicts: [{ field: "Annual fee", detail: "Axis listing shows a 'Lifetime free' badge; CardAdvisor lists ₹1,500 + GST waived at ₹5 lakh. Using the fee (conservative)." }],
    sources: [...c.sources, S.privilege],
    notVerified: drop(c.notVerified, "Category reward rates", "Forex markup", "Income eligibility", "Lounge access"),
  }),
  "axis-neo": (c) => ({
    ...c,
    fees: { ...c.fees, joining: 250, annual: 250, lifetimeFree: false, waiverNote: "Axis listing badge says 'Lifetime free' — may be an acquisition offer." },
    categories: withCats(c, [], ["lifetime-free"]),
    conflicts: [{ field: "Annual fee", detail: "Axis listing shows 'Lifetime free'; CardAdvisor lists ₹250. Using ₹250 (conservative)." }],
    sources: [...c.sources, S.axisLadder],
  }),
  "axis-atlas": (c) => ({
    ...c,
    status: "not-accepting",
    changes: [...c.changes, chg("2026-09-25", "Closed to new applicants; Accor restored at 2:1 (reported)", "Applications paused", "neutral", "ca-accor")],
    sources: [...c.sources, S.accor, S.travel],
  }),

  // ───── IndusInd ─────
  "indusind-legend": (c) => ({
    ...c,
    summary: "No annual fee, but a ₹5,000 one-time joining fee. Lounge access ended March 2025 and forex is now 1.8% (reported).",
    fees: { ...c.fees, joining: 5000, annual: 0, lifetimeFree: false, forexMarkup: 1.8, waiverNote: "One-time joining fee; no renewal fee." },
    categories: withCats(c, ["rewards"], ["lifetime-free"]),
    rewards: { ...c.rewards, pointValue: 0.5, pointValueBasis: "₹0.50 per point as cash credit (reported).", pointValueVerification: R },
    lounge: { domesticPerYear: 0, internationalPerYear: 0, condition: "Lounge access ended March 2025", verification: R },
    changes: [chg("2025-03-01", "Lounge access discontinued", "No lounge benefit", "negative", "ca-indusind")],
    conflicts: [{ field: "Fee", detail: "IndusInd's listing groups Legend under lifetime free; CardAdvisor reports a ₹5,000 one-time joining fee with no annual fee." }],
    sources: [...c.sources, S.indusind],
    notVerified: drop(c.notVerified, "Forex markup", "Lounge access"),
  }),
  "indusind-pinnacle": (c) => ({
    ...c,
    summary: "One-time ₹15,000 joining fee, no annual fee after. 2.5 RP/₹100 online, 1.5 on travel, 1 in stores at ₹0.75 a point; golf and concierge (reported).",
    fees: { ...c.fees, joining: 15000, annual: 0, waiverNote: "One-time joining fee; no renewal fee." },
    eligibility: { ...c.eligibility, minIncomeAnnual: 1000000, incomeNote: "₹10 lakh (salaried) / ₹12 lakh (self-employed), reported." },
    rewards: { ...c.rewards, pointValue: 0.75, pointValueBasis: "₹0.75 per point as cash credit; ₹149 + GST redemption fee (reported).", pointValueVerification: R, rules: { onlineShopping: { rate: 1.875, label: "2.5 RP / ₹100 online", verification: R }, amazon: { rate: 1.875, verification: R }, flipkart: { rate: 1.875, verification: R }, foodDelivery: { rate: 1.875, verification: R }, travel: { rate: 1.125, label: "1.5 RP / ₹100 online travel", verification: R }, offline: { rate: 0.75, label: "1 RP / ₹100 POS", verification: R }, grocery: { rate: 0.75, verification: R }, dining: { rate: 0.75, verification: R }, utilities: { rate: 0, label: "Excluded from online rate" } } },
    sources: [...c.sources, S.pinnacle],
    notVerified: drop(c.notVerified, "Category reward rates", "Annual fee", "Income eligibility"),
  }),
  "indusind-tiger": (c) => ({
    ...c,
    summary: "Lifetime-free Visa with Tiger Fintech: 8 domestic + 2 international lounges, 1.5% forex, golf. Points climb with yearly spend — 0.4% on the first ₹1 lakh (reported).",
    fees: { ...c.fees, joining: 0, annual: 0, lifetimeFree: true, forexMarkup: 1.5 },
    categories: withCats(c, ["lifetime-free", "lounge", "forex"]),
    lounge: { domesticPerYear: 8, internationalPerYear: 2, condition: "No spend gate published", verification: R },
    rewards: { ...c.rewards, pointValue: 0.4, pointValueBasis: "₹0.40 per point as cash credit (reported).", pointValueVerification: R, rules: Object.fromEntries((["amazon", "flipkart", "onlineShopping", "grocery", "dining", "travel", "offline", "foodDelivery"] as const).map((k) => [k, { rate: 0.4, label: "1 RP / ₹100 (2X–6X at higher annual spend, not modelled)", verification: R }])) },
    sources: [...c.sources, S.tiger, S.fintech],
    notVerified: drop(c.notVerified, "Category reward rates", "Annual fee", "Forex markup", "Lounge access"),
  }),
  "indusind-eazydiner": (c) => ({ ...c, name: "IndusInd Bank EazyDiner Signature Credit Card", summary: "₹2,999 dining card: up to 25% off at PayEazy-enabled EazyDiner restaurants (reported).", keyBenefits: ["Up to 25% cashback at PayEazy-enabled EazyDiner restaurants", "EazyDiner Prime membership bundled"], fees: { ...c.fees, joining: 2999, annual: 2999 }, sources: [...c.sources, S.dining], notVerified: drop(c.notVerified, "Annual fee") }),
  "indusind-eazydiner-platinum": (c) => ({ ...c, summary: "Lifetime-free dining card: up to 20% off at EazyDiner partner restaurants via PayEazy (reported).", keyBenefits: ["Up to 20% at EazyDiner partner restaurants (booked and paid via EazyDiner / PayEazy)"], fees: { ...c.fees, joining: 0, annual: 0, lifetimeFree: true }, categories: withCats(c, ["lifetime-free"]), sources: [...c.sources, S.dining], notVerified: drop(c.notVerified, "Annual fee") }),
  "indusind-avios": (c) => ({ ...c, milestones: [{ spend: 800000, period: "year", value: 18000, label: "18,000 Avios at ₹8 lakh (≈₹1/Avios)", verification: "estimate" }, { spend: 1600000, period: "year", value: 18000, label: "18,000 more Avios at ₹16 lakh", verification: "estimate" }], changes: [chg("2027-01-01", "New 6,000-Avios milestone at ₹4 lakh", "Up to 42,000 bonus Avios a year", "positive", "ca-avios", "Up to 36,000 a year", true)], sources: [...c.sources, S.avios] }),
};

export const newCards: CreditCard[] = [
  lite({ slug: "icici-emeralde-private", name: "ICICI Bank Emeralde Private Metal Credit Card", bank: "icici", cats: ["super-premium", "lounge", "travel"], tier: "super-premium", status: "invite-only", url: S.emPrivate.url, summary: "Invite-only ICICI metal card: ₹12,499 fee waived at ₹10 lakh, unlimited Priority Pass for primary and add-on, 2% forex (reported).", benefits: ["Unlimited Priority Pass (domestic + international), exempt from the ₹75k/quarter gate", "24x7 concierge, golf, travel insurance", "2% forex markup"], joining: 12499, annual: 12499, waiver: 1000000, forex: 2, lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: null, verification: R }, sources: [["ca-em-private", S.emPrivate.title, S.emPrivate.url, S.emPrivate.fields, 3]] }),
  lite({ slug: "cred-indusind-rupay", name: "CRED IndusInd Bank RuPay Credit Card", bank: "indusind", networks: ["RuPay"], cats: ["upi", "co-branded", "rewards"], tier: "entry", url: S.fintech.url, summary: "₹499 RuPay card with CRED: 5% back as points on online shopping, 1% on international and on bills/insurance paid via CRED (reported).", benefits: ["5% on online shopping", "1% on utility bills and insurance via CRED", "1% on international spends"], annual: 499, currency: "Reward Points", pointValue: 1, pointBasis: "Rates as reported (% value back).", rules: { onlineShopping: { rate: 5, verification: R }, amazon: { rate: 5, verification: R }, flipkart: { rate: 5, verification: R }, utilities: { rate: 1, label: "1% via CRED", verification: R }, insurance: { rate: 1, label: "1% via CRED", verification: R }, international: { rate: 1, verification: R } }, sources: [["ca-fintech", S.fintech.title, S.fintech.url, S.fintech.fields, 3]] }),
];

export function applyUpdates(cards: CreditCard[]): CreditCard[] {
  const p1 = cards.map((c) => (patches[c.slug] ? patches[c.slug](c) : c));
  const p2 = p1.map((c) => (patches2[c.slug] ? patches2[c.slug](c) : c));
  const p3 = p2.map((c) => (patches3[c.slug] ? patches3[c.slug](c) : c));
  return [...p3, ...newCards, ...newCards2, ...newCards3].map((c) => (patches4[c.slug] ? patches4[c.slug](c) : c));
}
