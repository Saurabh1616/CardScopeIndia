import type { CardCategory, CardChange, CreditCard, RewardRule, Source, SpendCategory } from "@/lib/types";
import { lite } from "./catalog";

/* Verification pass 2 (8 Dec 2026): Kotak, AU, HDFC — CardAdvisor (Tier 3), marked "reported". */
const D = "2026-12-08";
const R = "reported" as const;
const ca = (id: string, title: string, url: string, fields: string[]): Source => ({ id, title: `CardAdvisor — ${title}`, url, tier: 3, accessed: D, fields });
const S = {
  kotak: ca("ca-kotak", "Kotak credit cards 2026", "https://cardadvisor.in/banks/kotak-mahindra-bank-credit-cards", ["point values", "fees", "range"]),
  premium: ca("ca-premium", "Best premium credit cards 2026", "https://cardadvisor.in/articles/best-premium-credit-cards-india-2026", ["Solitaire", "Diners Black"]),
  lounges: ca("ca-lounges", "Airport lounge access guide 2026", "https://cardadvisor.in/articles/airport-lounge-access-india-guide", ["lounge", "spend gates"]),
  bluchip: ca("ca-bluchip", "IndiGo BluChip cards 2026", "https://cardadvisor.in/programs/indigo-bluchip", ["IndiGo Kotak fees", "earn"]),
  cibil: ca("ca-cibil", "CIBIL score & eligibility 2026", "https://cardadvisor.in/articles/cibil-score-credit-card-eligibility-guide", ["FD-backed cards"]),
  au: ca("ca-au", "AU Small Finance Bank credit cards 2026", "https://cardadvisor.in/banks/au-small-finance-bank-credit-cards", ["LIT", "Altura", "Xcite"]),
  vetta: ca("ca-vetta", "AU Vetta", "https://cardadvisor.in/cards/au-vetta", ["forex change", "earn", "fees"]),
  vettaRev: ca("ca-vetta-rev", "AU Vetta review 2026", "https://cardadvisor.in/articles/au-bank-vetta-credit-card-review-2026", ["lounge gate"]),
  altura: ca("ca-altura", "AU Altura review 2026", "https://cardadvisor.in/articles/au-altura-credit-card-review-2026", ["cashback", "cap", "lounge type"]),
  zenithPlus: ca("ca-zenith-plus", "Best hotel credit cards (Zenith Plus)", "https://cardadvisor.in/best-cards/hotel", ["launch", "lounge", "dining"]),
  nomo: ca("ca-nomo", "AU NOMO", "https://cardadvisor.in/cards/au-nomo", ["eligibility", "fees", "forex", "earn"]),
  hdfc: ca("ca-hdfc", "HDFC Bank credit cards 2026", "https://cardadvisor.in/banks/hdfc-bank-credit-cards", ["Diners Black", "Privilege fees"]),
  dcbRev: ca("ca-dcb", "HDFC Diners Club Black review 2026", "https://cardadvisor.in/articles/hdfc-diners-club-black-metal-review-2026", ["earn", "perks"]),
  travel: ca("ca-travel", "Best travel credit cards 2026", "https://cardadvisor.in/articles/best-travel-credit-cards-india-2026", ["forex", "waiver"]),
  dcp: ca("ca-dcp", "HDFC Diners Club Privilege", "https://cardadvisor.in/cards/hdfc-diners-privilege", ["fees", "lounge", "milestones"]),
  dining: ca("ca-dining", "Best dining cards — recent changes", "https://cardadvisor.in/best-cards/dining", ["Privilege earn cut", "5X dining"]),
  tataNeu: ca("ca-tata-neu", "Tata Neu Infinity HDFC", "https://cardadvisor.in/cards/hdfc-tata-neu-infinity", ["lounge", "earn", "NeuCoin expiry"]),
  bonvoy: ca("ca-bonvoy", "Marriott Bonvoy programme", "https://cardadvisor.in/programs/marriott-bonvoy", ["Marriott HDFC earn"]),
};

const drop = (list: string[], ...items: string[]) => list.filter((x) => !items.includes(x));
const cats = (c: CreditCard, add: CardCategory[] = [], remove: CardCategory[] = []) => [...new Set([...c.categories.filter((x) => !remove.includes(x)), ...add])];
const all = (rate: number, label: string, keys: SpendCategory[] = ["amazon", "flipkart", "onlineShopping", "grocery", "dining", "travel", "offline", "foodDelivery"]) =>
  Object.fromEntries(keys.map((k) => [k, { rate, label, verification: R } satisfies RewardRule]));
const chg = (date: string, title: string, current: string, impact: CardChange["impact"], sourceId: string, previous?: string): CardChange => ({ date, title, current, previous, impact, sourceId, verification: R });
const auGate = chg("2026-08-01", "AU raised the airport-lounge spend gate", "₹50,000 spend per quarter", "negative", "ca-zenith-plus", "₹20,000 per quarter");

export const patches2: Record<string, (c: CreditCard) => CreditCard> = {
  // ───── Kotak ─────
  "kotak-league-platinum": (c) => ({ ...c, rewards: { ...c.rewards, pointValue: 0.1, pointValueBasis: "₹0.10 per point in Kotak's catalogue; ~₹0.07 as cash (reported).", pointValueVerification: R }, drawbacks: ["Very low point value (₹0.10)"], sources: [...c.sources, S.kotak] }),
  "kotak-zen": (c) => ({ ...c, name: "Kotak Zen Signature Credit Card", rewards: { ...c.rewards, pointValue: 0.25, pointValueBasis: "₹0.25 per point (reported).", pointValueVerification: R }, lounge: { domesticPerYear: 8, internationalPerYear: 3, condition: "2 domestic per quarter on ₹75,000 prior-quarter spend; 3 international (Priority Pass, primary only)", verification: R }, sources: [...c.sources, S.kotak, S.lounges], notVerified: drop(c.notVerified, "Lounge access") }),
  "kotak-solitaire": (c) => ({
    ...c, status: "invite-only",
    summary: "Invite-only for Kotak Solitaire banking members (₹75 lakh family relationship). No annual fee, 3 Air Miles per ₹100 on Unbox travel at ₹1 a mile, 0% forex, unlimited lounges (reported).",
    keyBenefits: ["3 Air Miles per ₹100 on Kotak Unbox travel (₹1 per mile)", "0% forex markup", "Unlimited domestic and international lounges for primary and add-on"],
    fees: { ...c.fees, joining: 0, annual: 0, forexMarkup: 0 },
    lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: "Primary and add-on", verification: R },
    rewards: { ...c.rewards, currency: "Air Miles", pointValue: 1, pointValueBasis: "₹1 per Air Mile on Kotak Unbox (reported).", pointValueVerification: R, rules: { travel: { rate: 3, label: "3 Air Miles / ₹100 on Unbox travel", verification: R } } },
    sources: [...c.sources, S.premium],
    notVerified: drop(c.notVerified, "Annual fee", "Forex markup", "Lounge access"),
  }),
  "kotak-indigo": (c) => ({
    ...c, networks: ["RuPay"],
    summary: "IndiGo co-brand earning 3 BluChips per ₹100 on IndiGo bookings; no lounge access and no spend waiver (reported). Kotak's listing shows ₹0 fees with an asterisk; CardAdvisor lists ₹1,500.",
    fees: { ...c.fees, joining: 1500, annual: 1500 },
    lounge: { domesticPerYear: 0, internationalPerYear: 0, condition: "None published", verification: R },
    conflicts: [{ field: "Annual fee", detail: "Kotak listing: ₹0* (offer). CardAdvisor: ₹1,500 + GST. Using ₹1,500 (conservative)." }],
    sources: [...c.sources, S.bluchip],
  }),
  "kotak-indigo-premium": (c) => ({ ...c, name: "IndiGo XL Kotak Credit Card", summary: "Premium IndiGo co-brand: 5 BluChips per ₹100 on IndiGo bookings, ₹3,000 a year (reported).", fees: { ...c.fees, joining: 3000, annual: 3000 }, sources: [...c.sources, S.bluchip], notVerified: drop(c.notVerified, "Annual fee") }),
  "kotak-811-dream-different": (c) => ({ ...c, summary: "FD-backed card for building credit — no credit history needed. ₹250 + GST joining fee if the FD is below ₹20,000; no annual fee.", sources: [...c.sources, S.cibil] }),

  // ───── AU ─────
  "au-lit": (c) => ({ ...c, summary: "Lifetime free with a 0.25% base; switch on paid packs (₹49–₹399 a quarter) for up to 5% cashback on chosen categories, or lounge, OTT and dining add-ons (reported).", rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "Base rate as % value back (reported).", pointValueVerification: R, rules: all(0.25, "0.25% base (packs not modelled)") }, sources: [...c.sources, S.au], notVerified: drop(c.notVerified, "Category reward rates") }),
  "au-altura": (c) => ({ ...c, summary: "₹199 starter (waived at ₹40,000): 2% on groceries, departmental stores and utilities, capped at ₹50 a month. Lounge access is railway lounges, not airports (reported).", rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "Cashback.", pointValueVerification: R, rules: { grocery: { rate: 2, capGroup: "two", verification: R }, utilities: { rate: 2, capGroup: "two", verification: R } }, capGroups: { two: { monthlyCap: 50, label: "2% categories: ₹50 / month" } } }, lounge: { domesticPerYear: 0, internationalPerYear: 0, condition: "Railway lounges only, not airport", verification: R }, sources: [...c.sources, S.altura], notVerified: drop(c.notVerified, "Lounge access") }),
  "au-altura-plus": (c) => ({ ...c, summary: "₹499 (waived at ₹80,000): 1.5% offline cashback plus 2X points online (reported).", rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "Cashback.", pointValueVerification: R, rules: { offline: { rate: 1.5, label: "1.5% offline", verification: R }, grocery: { rate: 1.5, label: "1.5% offline", verification: R }, dining: { rate: 1.5, label: "1.5% offline", verification: R } } }, sources: [...c.sources, S.au] }),
  "au-xcite": (c) => ({ ...c, networks: ["RuPay"], fees: { ...c.fees, joining: 249, annual: 249, lifetimeFree: false }, categories: cats(c, ["upi"], ["lifetime-free"]), conflicts: [{ field: "Annual fee", detail: "AU listing tile says lifetime free; CardAdvisor lists the RuPay Xcite at ₹249. Using ₹249 (conservative)." }], sources: [...c.sources, S.au] }),
  "au-vetta": (c) => ({
    ...c, networks: ["Visa", "RuPay"],
    summary: "₹2,999 lifestyle card (waived at ₹1.5 lakh): 4 RP per ₹100 on grocery and departmental stores (~1%), lounge access behind a ₹50,000-a-quarter spend gate, forex 3.49% from Oct 2026 (reported).",
    fees: { ...c.fees, forexMarkup: 3.49 },
    rewards: { ...c.rewards, pointValue: 0.25, pointValueBasis: "≈ ₹0.25 per point (reported).", pointValueVerification: R, rules: { grocery: { rate: 1, label: "4 RP / ₹100", verification: R }, utilities: { rate: 0.25, label: "1 RP / ₹100", verification: R }, insurance: { rate: 0.25, label: "1 RP / ₹100", verification: R } } },
    lounge: { domesticPerYear: null, internationalPerYear: null, condition: "Gated on ₹50,000 spend per quarter", verification: R },
    changes: [chg("2026-10-01", "Forex markup raised", "3.49%", "negative", "ca-vetta", "2.99%"), auGate],
    sources: [...c.sources, S.vetta, S.vettaRev, S.zenithPlus],
    notVerified: drop(c.notVerified, "Forex markup"),
  }),
  "au-zenith": (c) => ({ ...c, fees: { ...c.fees, forexMarkup: 3.49 }, lounge: { domesticPerYear: 8, internationalPerYear: 8, condition: "2 + 2 per quarter, gated on ₹50,000 prior-quarter spend", verification: R }, changes: [chg("2026-10-01", "Forex markup raised", "3.49%", "negative", "ca-vetta", "1.99%"), auGate], sources: [...c.sources, S.lounges, S.vetta], notVerified: drop(c.notVerified, "Forex markup", "Lounge access") }),
  "au-zenith-plus": (c) => ({
    ...c, networks: ["Visa"],
    summary: "Metal card at ₹4,999 (waived at ₹8 lakh): unconditional domestic and international lounge access, unlimited golf, 2% back on dining, Taj Epicure at ₹12 lakh (reported).",
    keyBenefits: ["Domestic and international lounge access with no spend gate", "Unlimited golf", "2% value back on dining", "Taj Epicure membership on ₹12 lakh anniversary-year spend"],
    lounge: { domesticPerYear: null, internationalPerYear: null, condition: "Unconditional (no spend gate)", verification: R },
    rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "Rate as reported (% value back).", pointValueVerification: R, rules: { dining: { rate: 2, verification: R } } },
    changes: [chg("2025-01-27", "Zenith+ metal card launched", "₹4,999 + GST, waived at ₹8 lakh", "neutral", "ca-zenith-plus")],
    sources: [...c.sources, S.zenithPlus],
  }),
  "au-nomo": (c) => ({
    ...c,
    summary: "NRI-only, FD-backed premium travel card (FD of at least ₹20,000): 0.99% forex, global lounges (spend-gated), ₹5,000 MakeMyTrip welcome voucher against a ₹4,999 fee (reported).",
    keyBenefits: ["0.99% forex markup", "Global lounge access (₹50,000/quarter spend gate)", "₹5,000 MakeMyTrip welcome voucher", "Backed by a fixed deposit — for Non-Resident Indians only"],
    categories: cats(c, ["travel", "forex", "lounge"], ["entry-level"]), tier: "premium",
    fees: { ...c.fees, joining: 4999, annual: 4999, forexMarkup: 0.99 },
    eligibility: { ...c.eligibility, notes: "Non-Resident Indians only; FD of ₹20,000+ required." },
    rewards: { ...c.rewards, pointValue: 0.25, pointValueBasis: "2 RP per ₹100 ≈ 0.5% (reported).", pointValueVerification: R, rules: all(0.5, "2 RP / ₹100 (cap 5,000 RP per cycle)") },
    lounge: { domesticPerYear: null, internationalPerYear: null, condition: "Gated on ₹50,000 spend per quarter", verification: R },
    changes: [auGate],
    sources: [...c.sources, S.nomo, S.cibil, S.zenithPlus],
    notVerified: drop(c.notVerified, "Annual fee", "Forex markup", "Category reward rates"),
  }),

  // ───── HDFC ─────
  "hdfc-diners-black-metal": (c) => ({
    ...c,
    summary: "~3.3% flat (5 RP per ₹150 at ₹1 on SmartBuy), up to 10X on SmartBuy, unlimited lounges on the Diners network, Club Marriott / Swiggy One / Amazon Prime memberships. ₹10,000 fee waived at ₹8 lakh; 2% forex (reported).",
    keyBenefits: ["5 RP per ₹150 (~3.3% at ₹1/point via SmartBuy)", "Up to 10X on SmartBuy", "Unlimited lounges — the card is the pass", "Club Marriott, Swiggy One and Amazon Prime on ₹1.5 lakh spend in 90 days"],
    fees: { ...c.fees, joining: 10000, annual: 10000, forexMarkup: 2 },
    lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: "Diners Club network", verification: R },
    rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "₹1 per point on SmartBuy flights/hotels; ~₹0.30 as statement credit (reported).", pointValueVerification: R, rules: { ...all(3.33, "5 RP / ₹150"), utilities: { rate: 3.33, verification: R }, insurance: { rate: 3.33, verification: R }, fuel: { rate: 0, label: "Excluded" } } },
    drawbacks: ["Diners Club acceptance is narrower — carry a Visa/Mastercard backup", "Whole card capped at 75,000 RP per statement cycle"],
    sources: [...c.sources, S.hdfc, S.dcbRev, S.premium, S.travel],
    notVerified: drop(c.notVerified, "Category reward rates", "Annual fee", "Forex markup", "Lounge access"),
  }),
  "hdfc-diners-privilege": (c) => ({
    ...c,
    summary: "₹1,000 fee (waived at ₹3 lakh): 4 RP per ₹200 (~1% at ₹0.50), 5X dining on Swiggy/Zomato, ₹1,500 vouchers each quarter on ₹1.5 lakh. Lounges now need ₹60,000 prior-quarter spend (reported).",
    fees: { ...c.fees, joining: 1000, annual: 1000 },
    lounge: { domesticPerYear: 8, internationalPerYear: 4, condition: "2 domestic + 1 international per quarter, on ₹60,000 spend in the previous quarter", verification: R },
    rewards: { ...c.rewards, pointValue: 0.5, pointValueBasis: "₹0.50 on SmartBuy; ~₹0.20 as statement credit (reported).", pointValueVerification: R, rules: { ...all(1, "4 RP / ₹200"), foodDelivery: { rate: 5, label: "5X on Swiggy / Zomato", verification: R } } },
    milestones: [{ spend: 150000, period: "quarter", value: 1500, label: "₹1,500 vouchers on ₹1.5 lakh in a quarter", verification: R }],
    changes: [...c.changes, chg("2026-05-15", "Base earn rate cut ~25%", "4 RP per ₹200 (~1%)", "negative", "ca-dining", "4 RP per ₹150 (~1.33%)")],
    sources: [...c.sources, S.dcp, S.dining, S.hdfc],
    notVerified: drop(c.notVerified, "Category reward rates", "Annual fee", "Lounge access"),
  }),
  "hdfc-tata-neu-infinity": (c) => ({
    ...c, networks: ["RuPay"],
    summary: "5% NeuCoins across Tata brands, 1.5% elsewhere (incl. RuPay UPI, capped). ₹1,499 fee waived at ₹3 lakh. 8 domestic lounges (₹50,000/quarter gate) + 4 international; NeuCoins expire after 12 months (reported).",
    lounge: { domesticPerYear: 8, internationalPerYear: 4, condition: "2 domestic per quarter on ₹50,000 spend in the quarter (since 10 Jun 2025)", verification: R },
    rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "1 NeuCoin = ₹1 within the Tata ecosystem (reported).", pointValueVerification: R, rules: all(1.5, "1.5% on non-Tata spends (5% on Tata brands not modelled)") },
    welcome: "1,499 NeuCoins.",
    drawbacks: ["NeuCoins usable only in the Tata ecosystem and expire after 12 months", "UPI earning capped"],
    sources: [...c.sources, S.tataNeu],
    notVerified: drop(c.notVerified, "Category reward rates", "Lounge access"),
  }),
  "hdfc-marriott-bonvoy": (c) => ({ ...c, summary: "Earns Marriott Bonvoy points directly — about 0.8% back on everyday spend; worth holding for Free Night Awards and status. ₹3,000 fee, no spend waiver (reported).", rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "~0.8% value back on everyday spend (reported).", pointValueVerification: R, rules: all(0.8, "≈0.8% in Bonvoy points") }, sources: [...c.sources, S.bonvoy], notVerified: drop(c.notVerified, "Category reward rates") }),
};

export const newCards2: CreditCard[] = [
  lite({ slug: "kotak-white-reserve", name: "Kotak White Reserve Credit Card", bank: "kotak", cats: ["super-premium"], tier: "super-premium", status: "invite-only", url: S.kotak.url, summary: "Kotak's invite-only top card at ₹12,500 a year; points worth about ₹1 (₹0.70 as cash) (reported).", benefits: ["Points worth ~₹1 (₹0.70 cash-out)"], annual: 12500, pointValue: 1, pointBasis: "≈ ₹1 per point typical; ₹0.70 as cash (reported).", sources: [["ca-kotak", S.kotak.title, S.kotak.url, S.kotak.fields, 3], ["ca-pv", "CardAdvisor — Real point-value index 2026", "https://cardadvisor.in/articles/real-point-value-index-india-2026", ["point value"], 3]] }),
];
