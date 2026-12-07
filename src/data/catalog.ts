import type { CardCategory, CardChange, CreditCard, Lounge, Milestone, Network, RewardRule, SpendCategory, Tier } from "@/lib/types";

/*
 * Catalogue cards — added 8 Dec 2026 from issuer listing pages, MITCs and Key Fact Statements.
 * These records carry the facts we could verify (mostly fees, waivers and headline benefits).
 * Reward tables are left empty (→ "Not verified") until each card's own T&C is reviewed,
 * so they are listed and searchable but not ranked by the calculator.
 */

const D = "2026-12-08";
export type Src = [id: string, title: string, url: string, fields: string[], tier?: 1 | 2 | 3];

export const SRC = {
  hdfcMitc: ["hdfc-mitc", "HDFC Bank — MITC (updated 26 Nov 2026)", "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/personal-mitc/mitc-in-english.pdf", ["fees", "waiver"]],
  hdfcCo: ["hdfc-co-mitc", "HDFC Bank — Co-branded cards MITC (08 May 2026)", "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/co-branded-most-important-terms-and-conditions-for-credit-cards.pdf", ["fees", "waiver"]],
  hdfcFw: ["hdfc-fee-waiver", "HDFC Bank — Fee waiver conditions (Dec 2026)", "https://www.hdfc.bank.in/credit-cards/services/fee-waiver-condition", ["fees", "waiver", "activation offer"]],
  hdfcKfs: ["hdfc-kfs", "HDFC Bank — KFS cum MITC (15 Dec 2025)", "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/indian-oil-hdfc-bank-credit-card/part-i-key-fact-statement-cum-most-important-terms-and-conditions-for-credit-cards.pdf", ["fees", "waiver"]],
  hdfcIrctc: ["hdfc-irctc", "HDFC Bank — IRCTC Credit Card", "https://hdfc.bank.in/credit-cards/irctc-credit-card", ["fees", "rewards", "welcome"]],
  sbiKfs: ["sbi-kfs-dec", "SBI Card — Key Fact Statement (Dec 2026)", "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/kfs/key-fact-statement.pdf", ["fees", "waiver"]],
  sbiKfsApr: ["sbi-kfs-apr", "SBI Card — Key Fact Statement (Apr 2026)", "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/key-fact-statement.pdf", ["fees", "waiver"]],
  sbiMitc: ["sbi-mitc", "SBI Card — Most Important Terms & Conditions", "https://www.sbicard.com/en/most-important-terms-and-conditions.page", ["fees", "waiver"]],
  sbiList: ["sbi-list", "SBI Card — Credit cards listing", "https://www.sbicard.com/en/personal/credit-cards.html", ["fees", "lounge"]],
  sbiNotices: ["sbi-notices", "SBI Card — Customer notices", "https://www.sbicard.com/en/customer-notices.page", ["changes"]],
  auList: ["au-list", "AU Small Finance Bank — Credit cards", "https://www.au.bank.in/personal-banking/credit-cards", ["fees", "waiver", "benefits"]],
  idfcList: ["idfc-list", "IDFC FIRST Bank — Credit cards", "https://idfcfirst.bank.in/credit-card", ["fees", "forex", "benefits"]],
  amexList: ["amex-list", "American Express India — Credit cards", "https://www.americanexpress.com/in/credit-cards/", ["fees", "benefits"]],
  indList: ["indusind-list", "IndusInd Bank — Credit cards listing", "https://www.indusind.bank.in/in/en/personal/cards/credit-card.html", ["fee type"]],
  iciciList: ["icici-list", "ICICI Bank — Credit cards listing", "https://www.icici.bank.in/personal-banking/cards/credit-card", ["card list", "positioning"]],
  axisList: ["axis-list", "Axis Bank — Credit cards listing", "https://www.axis.bank.in/cards/credit-card", ["fees", "benefits"]],
  axisOld: ["axis-list-2", "Axis Bank — Credit cards (axisbank.com listing)", "https://www.axisbank.com/retail/cards/credit-card", ["fees", "benefits"]],
  axisNri: ["axis-nri", "Axis Bank — NRI credit cards", "https://www.axis.bank.in/nri", ["fees", "benefits"]],
} satisfies Record<string, Src>;

interface Lite {
  slug: string;
  name: string;
  bank: string;
  networks?: Network[];
  cats: CardCategory[];
  tier: Tier;
  status?: CreditCard["status"];
  url: string;
  summary: string;
  benefits: string[];
  joining?: number | null;
  annual?: number | null;
  ltf?: boolean;
  waiver?: number | null;
  waiverNote?: string;
  forex?: number | null;
  income?: number | null;
  lounge?: Partial<Lounge>;
  welcome?: string;
  rules?: Partial<Record<SpendCategory, RewardRule>>;
  capGroups?: CreditCard["rewards"]["capGroups"];
  currency?: string;
  pointValue?: number | null;
  pointBasis?: string;
  milestones?: Milestone[];
  changes?: CardChange[];
  sources: Src[];
  drawbacks?: string[];
}

export function lite(c: Lite): CreditCard {
  const hasRules = !!c.rules && Object.keys(c.rules).length > 0;
  const notVerified = [
    !hasRules && "Category reward rates",
    c.annual === undefined && !c.ltf && "Annual fee",
    c.forex === undefined && "Forex markup",
    c.income === undefined && "Income eligibility",
    !c.lounge && "Lounge access",
  ].filter(Boolean) as string[];
  return {
    slug: c.slug,
    name: c.name,
    bankSlug: c.bank,
    networks: c.networks ?? [],
    categories: c.cats,
    tier: c.tier,
    status: c.status ?? "active",
    officialUrl: c.url,
    summary: c.summary,
    keyBenefits: c.benefits,
    bestFor: [],
    avoidIf: [],
    fees: {
      joining: c.ltf ? 0 : c.joining ?? c.annual ?? null,
      annual: c.ltf ? 0 : c.annual ?? null,
      lifetimeFree: !!c.ltf,
      waiverSpend: c.waiver ?? null,
      waiverNote: c.waiverNote,
      forexMarkup: c.forex ?? null,
    },
    eligibility: { minIncomeAnnual: c.income ?? null, minAge: null },
    rewards: {
      currency: c.currency ?? "Reward Points",
      pointValue: c.pointValue ?? null,
      pointValueBasis: c.pointBasis ?? "Not verified yet.",
      pointValueVerification: "verified",
      rules: c.rules ?? {},
      capGroups: c.capGroups,
      exclusions: [],
    },
    milestones: c.milestones ?? [],
    welcome: c.welcome ?? null,
    lounge: { domesticPerYear: null, internationalPerYear: null, condition: null, ...c.lounge },
    otherBenefits: [],
    drawbacks: c.drawbacks ?? (hasRules ? [] : ["Full reward table not yet verified by CardScope — check the bank's T&C"]),
    changes: c.changes ?? [],
    sources: c.sources.map(([id, title, url, fields, tier]) => ({ id, title, url, fields, tier: tier ?? 1, accessed: D })),
    lastVerified: D,
    notVerified,
  };
}

export const catalogCards: CreditCard[] = [
  // ───── HDFC Bank ─────
  lite({ slug: "hdfc-tata-neu-infinity", name: "Tata Neu Infinity HDFC Bank Credit Card", bank: "hdfc", cats: ["co-branded", "shopping", "rewards"], tier: "mid", url: "https://www.hdfc.bank.in/credit-cards", summary: "Tata Neu co-brand earning NeuCoins. ₹1,499 fee, waived at ₹3 lakh annual spend.", benefits: ["Rewards credited as Tata NeuCoins (calculated as % of spend)"], annual: 1499, waiver: 300000, currency: "NeuCoins", sources: [SRC.hdfcMitc, SRC.hdfcCo] }),
  lite({ slug: "hdfc-marriott-bonvoy", name: "Marriott Bonvoy HDFC Bank Credit Card", bank: "hdfc", cats: ["co-branded", "travel", "premium"], tier: "premium", url: "https://www.hdfc.bank.in/credit-cards", summary: "Hotel co-brand earning Marriott Bonvoy points. ₹3,000 fee with no spend-based waiver.", benefits: ["Earns Marriott Bonvoy points"], annual: 3000, waiverNote: "No spend-based renewal waiver (MITC: NA).", currency: "Marriott Bonvoy points", sources: [SRC.hdfcKfs, SRC.hdfcCo] }),
  lite({ slug: "hdfc-diners-privilege", name: "HDFC Bank Diners Club Privilege Credit Card", bank: "hdfc", networks: ["Diners Club"], cats: ["rewards", "travel", "lounge"], tier: "premium", url: "https://www.hdfc.bank.in/credit-cards", summary: "Diners Club rewards card. Renewal waived at ₹3 lakh spend; lounge access gated on prior-quarter spend from July 2026 (reported).", benefits: ["Renewal fee waived at ₹3 lakh annual spend"], waiver: 300000, sources: [SRC.hdfcMitc, ["dcp-2026", "CardInsider — Diners Club Privilege update (2026)", "https://cardinsider.com/blog/hdfc-diners-club-privilege-update/", ["lounge change"], 3]], changes: [{ date: "2026-07-01", title: "Lounge access needs ₹60,000 spend (reported)", current: "Lounge access tied to ₹60,000 spend in the previous quarter", impact: "negative", sourceId: "dcp-2026", verification: "reported" }] }),
  lite({ slug: "hdfc-diners-black-metal", name: "HDFC Bank Diners Club Black Metal Edition", bank: "hdfc", networks: ["Diners Club"], cats: ["super-premium", "rewards", "travel"], tier: "super-premium", url: "https://www.hdfc.bank.in/credit-cards", summary: "HDFC's Diners Club metal flagship. Renewal waived at ₹8 lakh annual spend.", benefits: ["Renewal fee waived at ₹8 lakh annual spend", "SmartBuy accelerated cap 10,000 RP/month"], waiver: 800000, sources: [SRC.hdfcMitc, ["hdfc-sb-caps", "HDFC SmartBuy — accelerated reward caps", "https://offers.smartbuy.hdfc.bank.in/offer_details/smartbuy/15282", ["SmartBuy cap"]]] }),
  lite({ slug: "hdfc-freedom", name: "HDFC Bank Freedom Credit Card", bank: "hdfc", cats: ["entry-level", "rewards"], tier: "entry", url: "https://www.hdfc.bank.in/credit-cards/services/fee-waiver-condition", summary: "Entry card at ₹500, renewal waived on ₹50,000 annual spend.", benefits: ["First-year fee returned as a gift voucher of equal value", "₹250 voucher for 1 transaction within 37 days"], annual: 500, waiver: 50000, sources: [SRC.hdfcFw] }),
  lite({ slug: "hdfc-moneyback-plus", name: "HDFC Bank MoneyBack+ Credit Card", bank: "hdfc", cats: ["entry-level", "rewards", "shopping"], tier: "entry", url: "https://www.hdfc.bank.in/credit-cards/services/fee-waiver-condition", summary: "Entry rewards card at ₹500, renewal waived on ₹50,000 annual spend.", benefits: ["First-year fee returned as a gift voucher of equal value", "₹250 voucher for 1 transaction within 37 days"], annual: 500, waiver: 50000, sources: [SRC.hdfcFw] }),
  lite({ slug: "hdfc-pixel-play", name: "HDFC Bank PIXEL Play Credit Card", bank: "hdfc", cats: ["cashback", "entry-level"], tier: "entry", url: "https://www.hdfc.bank.in/credit-cards", summary: "App-based customisable card. ₹500 fee, renewal waived at ₹1 lakh annual spend.", benefits: ["Renewal waived on ₹1,00,000 annual spend"], annual: 500, waiver: 100000, currency: "CashPoints", sources: [SRC.hdfcKfs] }),
  lite({ slug: "hdfc-pixel-go", name: "HDFC Bank PIXEL Go Credit Card", bank: "hdfc", cats: ["cashback", "entry-level"], tier: "entry", url: "https://www.hdfc.bank.in/credit-cards", summary: "Lower-fee PIXEL variant. ₹250 fee, renewal waived at ₹50,000 annual spend.", benefits: ["Renewal waived on ₹50,000 annual spend"], annual: 250, waiver: 50000, currency: "CashPoints", sources: [SRC.hdfcKfs] }),
  lite({ slug: "hdfc-irctc", name: "IRCTC HDFC Bank Credit Card", bank: "hdfc", cats: ["co-branded", "travel"], tier: "entry", url: "https://hdfc.bank.in/credit-cards/irctc-credit-card", summary: "Rail co-brand: 5 RP per ₹100 on IRCTC website and Rail Connect app, ₹500 fee.", benefits: ["5 Reward Points per ₹100 on IRCTC ticketing", "₹500 gift voucher on activation", "IRCTC executive lounge access"], annual: 500, sources: [SRC.hdfcIrctc] }),

  // ───── SBI Card ─────
  lite({ slug: "sbi-card-prime", name: "SBI Card PRIME", bank: "sbi-card", cats: ["rewards", "premium", "lounge"], tier: "premium", url: "https://www.sbicard.com/en/personal/credit-cards/sbi-card-prime.html", summary: "₹2,999 lifestyle card with 8 domestic + 4 Priority Pass international lounge visits a year; renewal waived at ₹3 lakh.", benefits: ["8 domestic + 4 international (Priority Pass) lounge visits a year", "₹1,000 Pizza Hut e-voucher on ₹50,000 quarterly spend", "₹7,000 Yatra/Pantaloons voucher on ₹5 lakh annual spend"], annual: 2999, waiver: 300000, lounge: { domesticPerYear: 8, internationalPerYear: 4, condition: null, verification: "verified" }, milestones: [{ spend: 50000, period: "quarter", value: 1000, label: "₹1,000 Pizza Hut e-voucher on ₹50,000 in a quarter" }, { spend: 500000, period: "year", value: 7000, label: "₹7,000 Yatra/Pantaloons e-voucher on ₹5 lakh" }], sources: [["sbi-prime", "SBI Card — SBI Card PRIME", "https://www.sbicard.com/en/personal/credit-cards/sbi-card-prime.html", ["fees", "milestones"]], SRC.sbiList, SRC.sbiKfsApr] }),
  lite({ slug: "sbi-card-elite", name: "SBI Card ELITE", bank: "sbi-card", cats: ["premium", "rewards", "lounge"], tier: "premium", url: "https://www.sbicard.com/en/personal/credit-cards.html", summary: "₹4,999 premium SBI card; renewal waived at ₹10 lakh annual spend.", benefits: ["Renewal waived at ₹10 lakh annual spend"], annual: 4999, waiver: 1000000, sources: [SRC.sbiKfsApr, SRC.sbiMitc] }),
  lite({ slug: "sbi-aurum", name: "AURUM SBI Card", bank: "sbi-card", cats: ["super-premium"], tier: "super-premium", url: "https://www.sbicard.com/en/most-important-terms-and-conditions.page", summary: "SBI's top card at ₹9,999; renewal waived at ₹12 lakh annual spend.", benefits: ["Renewal waived at ₹12 lakh annual spend"], annual: 9999, waiver: 1200000, sources: [SRC.sbiMitc] }),
  lite({ slug: "sbi-miles-elite", name: "SBI Card Miles Elite", bank: "sbi-card", cats: ["travel", "premium"], tier: "premium", url: "https://www.sbicard.com/en/personal/credit-cards.html", summary: "₹4,999 travel-miles card.", benefits: ["Travel-focused miles programme"], annual: 4999, sources: [SRC.sbiList] }),
  lite({ slug: "sbi-miles-prime", name: "SBI Card Miles Prime", bank: "sbi-card", cats: ["travel"], tier: "mid", url: "https://www.sbicard.com/en/personal/credit-cards.html", summary: "₹2,999 travel-miles card; renewal waived at ₹10 lakh (KFS Apr 2026).", benefits: ["Renewal waived at ₹10 lakh annual spend"], annual: 2999, waiver: 1000000, sources: [SRC.sbiKfsApr] }),
  lite({ slug: "sbi-miles", name: "SBI Card Miles", bank: "sbi-card", cats: ["travel", "entry-level"], tier: "mid", url: "https://www.sbicard.com/en/personal/credit-cards.html", summary: "₹1,499 entry travel card; renewal waived at ₹6 lakh.", benefits: ["Renewal waived at ₹6 lakh annual spend"], annual: 1499, waiver: 600000, sources: [SRC.sbiKfsApr] }),
  lite({ slug: "sbi-simplysave", name: "SimplySAVE SBI Card", bank: "sbi-card", cats: ["rewards", "entry-level", "dining"], tier: "entry", url: "https://www.sbicard.com/en/personal/credit-cards/simplysave-sbi-card.html", summary: "₹499 everyday card: 10X points on dining, movies, departmental stores and grocery; fee reversed at ₹1 lakh.", benefits: ["10X Reward Points on dining, movies, departmental stores and grocery", "2,000 bonus Reward Points", "1% fuel surcharge waiver"], annual: 499, waiver: 100000, pointValue: 0.25, pointBasis: "4 RP = ₹1 (SBI Card).", rules: { dining: { rate: 2.5, label: "10X (10 RP / ₹100)" }, grocery: { rate: 2.5, label: "10X (10 RP / ₹100)" } }, sources: [["sbi-ss", "SBI Card — SimplySAVE", "https://www.sbicard.com/en/personal/credit-cards/simplysave-sbi-card.html", ["fees", "10X categories"]], ["sbi-bpcl-pv", "SBI Card — BPCL SBI Card (4 RP = ₹1)", "https://www.sbicard.com/en/personal/credit-cards/bpcl-sbi-card.html", ["point value"]]] }),
  lite({ slug: "sbi-bpcl", name: "BPCL SBI Card", bank: "sbi-card", networks: ["Visa"], cats: ["fuel", "co-branded", "entry-level"], tier: "entry", url: "https://www.sbicard.com/en/personal/credit-cards/bpcl-sbi-card.html", summary: "₹499 fuel card: 13X points at BPCL (4.25% value back incl. surcharge waiver), max 1,300 RP per cycle.", benefits: ["13X RP on BPCL fuel (4.25% value back incl. 1% surcharge waiver)", "1 RP per ₹100 on other retail spends", "Fee reversed at ₹1 lakh annual spend (from 1 May 2026)"], annual: 499, waiver: 100000, pointValue: 0.25, currency: "Reward Points", pointBasis: "4 RP = ₹1 (SBI Card).", rules: { fuel: { rate: 3.25, label: "13 RP / ₹100 at BPCL (+1% surcharge waiver)", capGroup: "fuel", note: "Assumes BPCL pumps." }, offline: { rate: 0.25, label: "1 RP / ₹100" }, grocery: { rate: 0.25, label: "1 RP / ₹100" }, dining: { rate: 0.25, label: "1 RP / ₹100" }, onlineShopping: { rate: 0.25, label: "1 RP / ₹100" }, amazon: { rate: 0.25, label: "1 RP / ₹100" }, flipkart: { rate: 0.25, label: "1 RP / ₹100" }, foodDelivery: { rate: 0.25, label: "1 RP / ₹100" }, travel: { rate: 0.25, label: "1 RP / ₹100" } }, capGroups: { fuel: { monthlyCap: 325, label: "BPCL: 1,300 RP / billing cycle (₹325)" } }, changes: [{ date: "2026-05-01", title: "Fee-reversal spend raised", previous: "₹50,000", current: "₹1,00,000 annual spend", impact: "negative", sourceId: "sbi-notices", verification: "verified" }], sources: [["sbi-bpcl", "SBI Card — BPCL SBI Card", "https://www.sbicard.com/en/personal/credit-cards/bpcl-sbi-card.html", ["rates", "cap", "point value"]], SRC.sbiNotices] }),
  lite({ slug: "sbi-apollo", name: "Apollo SBI Card", bank: "sbi-card", cats: ["co-branded", "entry-level"], tier: "entry", url: "https://www.sbicard.com/en/personal/credit-cards/apollo-sbi-card.html", summary: "₹499 health co-brand; fee waived on ₹1 lakh annual spend.", benefits: ["Fee waived at ₹1 lakh annual spend", "1% fuel surcharge waiver (max ₹100/month)"], annual: 499, waiver: 100000, sources: [["sbi-apollo", "SBI Card — Apollo SBI Card", "https://www.sbicard.com/en/personal/credit-cards/apollo-sbi-card.html", ["fees"]]] }),
  lite({ slug: "sbi-apollo-select", name: "Apollo SBI Card SELECT", bank: "sbi-card", cats: ["co-branded"], tier: "mid", url: "https://www.sbicard.com/en/personal/credit-cards/apollo-sbi-card-select.html", summary: "₹1,499 health co-brand; renewal reversed at ₹3 lakh, smartwatch at ₹6 lakh.", benefits: ["Renewal reversal at ₹3 lakh annual spend", "Noise smartwatch (₹7,999) at ₹6 lakh annual spend"], annual: 1499, waiver: 300000, sources: [["sbi-apollo-sel", "SBI Card — Apollo SBI Card SELECT", "https://www.sbicard.com/en/personal/credit-cards/apollo-sbi-card-select.html", ["fees", "milestones"]]] }),
  lite({ slug: "sbi-reliance-prime", name: "Reliance SBI Card PRIME", bank: "sbi-card", cats: ["co-branded", "shopping"], tier: "mid", url: "https://www.sbicard.com/en/personal/credit-cards.html", summary: "₹2,999 Reliance retail co-brand; renewal waived at ₹3 lakh.", benefits: ["Renewal waived at ₹3 lakh annual spend"], annual: 2999, waiver: 300000, sources: [SRC.sbiKfsApr] }),
  lite({ slug: "sbi-indigo", name: "IndiGo SBI Card", bank: "sbi-card", cats: ["co-branded", "travel"], tier: "mid", url: "https://www.sbicard.com/en/personal/credit-cards/indigo-sbi-card.html", summary: "₹1,499 IndiGo airline co-brand.", benefits: ["Airline co-brand with IndiGo"], annual: 1499, sources: [["sbi-indigo-p", "SBI Card — IndiGo SBI Card", "https://www.sbicard.com/en/personal/credit-cards/indigo-sbi-card.html", ["fees"]]] }),
  lite({ slug: "sbi-indigo-elite", name: "IndiGo SBI Card ELITE", bank: "sbi-card", cats: ["co-branded", "travel", "premium"], tier: "premium", url: "https://www.sbicard.com/en/personal/credit-cards.html", summary: "₹4,999 premium IndiGo co-brand.", benefits: ["Premium airline co-brand with IndiGo"], annual: 4999, sources: [SRC.sbiKfsApr] }),

  // ───── AU Small Finance Bank ─────
  lite({ slug: "au-lit", name: "AU LIT Credit Card", bank: "au", cats: ["lifetime-free", "entry-level"], tier: "entry", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "Lifetime-free card where you pick (and pay for) only the feature packs you want.", benefits: ["Choose features as per your lifestyle", "Pay only for the features used"], ltf: true, sources: [SRC.auList] }),
  lite({ slug: "au-altura", name: "AU Altura Credit Card", bank: "au", cats: ["cashback", "entry-level"], tier: "entry", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹199 cashback card (1% & 2%); renewal waived at ₹40,000 annual spend.", benefits: ["1% & 2% cashback", "₹50 additional cashback milestone"], annual: 199, waiver: 40000, waiverNote: "Year 1: ₹10,000 in 90 days; year 2+: ₹40,000 a year.", currency: "Cashback", sources: [SRC.auList] }),
  lite({ slug: "au-altura-plus", name: "AU Altura Plus Credit Card", bank: "au", cats: ["cashback", "entry-level"], tier: "entry", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹499 card with 1.5% cashback; renewal waived at ₹80,000.", benefits: ["1.5% cashback", "500 bonus RP on calendar-month milestone"], annual: 499, waiver: 80000, waiverNote: "Year 1: ₹20,000 in 90 days; year 2+: ₹80,000 a year.", currency: "Cashback", sources: [SRC.auList] }),
  lite({ slug: "au-vetta", name: "AU Vetta Credit Card", bank: "au", cats: ["rewards"], tier: "mid", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹2,999 rewards card with quarterly milestones; waived at ₹1.5 lakh.", benefits: ["1,000 bonus RP birthday benefit", "500 & 1,000 bonus RP quarterly milestones", "₹1,000 anniversary vouchers"], annual: 2999, waiver: 150000, sources: [SRC.auList] }),
  lite({ slug: "au-zenith", name: "AU Zenith Credit Card", bank: "au", cats: ["premium", "rewards"], tier: "premium", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹7,999 premium card; waived at ₹5 lakh annual spend.", benefits: ["2,500 bonus RP birthday benefit", "₹1,000 vouchers quarterly milestone"], annual: 7999, waiver: 500000, sources: [SRC.auList] }),
  lite({ slug: "au-zenith-plus", name: "AU Zenith+ Credit Card", bank: "au", cats: ["super-premium", "travel"], tier: "super-premium", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "Metal card at ₹4,999; renewal waived at ₹8 lakh retail spend.", benefits: ["Metal card", "Taj Epicure membership", "Welcome luxury vouchers / RP worth ₹5,000"], annual: 4999, waiver: 800000, sources: [SRC.auList] }),
  lite({ slug: "au-spont", name: "AU SPONT Credit Card", bank: "au", networks: ["RuPay"], cats: ["upi", "entry-level"], tier: "entry", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹299 card from AU.", benefits: ["Annual fee ₹299"], annual: 299, sources: [SRC.auList] }),
  lite({ slug: "au-ixigo", name: "ixigo AU Credit Card", bank: "au", cats: ["co-branded", "travel"], tier: "entry", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹999 travel co-brand with ixigo; waived at ₹1 lakh.", benefits: ["Year 1 waiver on ₹1,000 spend in 30 days"], annual: 999, waiver: 100000, sources: [SRC.auList] }),
  lite({ slug: "au-abc-pro", name: "AU ABC Pro Credit Card", bank: "au", cats: ["lounge"], tier: "mid", url: "https://www.au.bank.in/personal-banking/credit-cards", summary: "₹999 card issued with a Priority Pass; waived at ₹1.5 lakh.", benefits: ["Priority Pass lounge card issued with the card"], annual: 999, waiver: 150000, sources: [SRC.auList] }),

  // ───── IDFC FIRST Bank ─────
  lite({ slug: "idfc-first-classic", name: "IDFC FIRST Classic Credit Card", bank: "idfc-first", cats: ["lifetime-free", "entry-level", "rewards"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "Lifetime free, up to 10X points, 25% off movie tickets, zero forex.", benefits: ["Welcome benefits up to ₹1,500", "25% off movie tickets", "Up to 10X Reward Points"], ltf: true, forex: 0, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-select", name: "IDFC FIRST Select Credit Card", bank: "idfc-first", cats: ["lifetime-free", "lounge", "rewards"], tier: "mid", url: "https://idfcfirst.bank.in/credit-card", summary: "Lifetime free with 1 domestic lounge visit a quarter and BOGO movies.", benefits: ["Buy 1 Get 1 movie ticket twice a month", "1 domestic lounge visit every quarter", "Zero forex"], ltf: true, forex: 0, lounge: { domesticPerYear: 4, internationalPerYear: null, condition: "1 per quarter", verification: "verified" }, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-power-plus", name: "IDFC FIRST Power+ Credit Card", bank: "idfc-first", cats: ["fuel", "co-branded"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "Fuel-focused: up to 6.5% savings on fuel, 1 domestic lounge a quarter.", benefits: ["Up to 6.5% savings on fuel", "Welcome benefits up to ₹2,500", "1 domestic lounge visit per quarter"], forex: 0, lounge: { domesticPerYear: 4, internationalPerYear: null, condition: "1 per quarter", verification: "verified" }, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-power", name: "IDFC FIRST Power Credit Card", bank: "idfc-first", cats: ["fuel", "co-branded", "upi"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "Fuel card with up to 5% savings and 2X rewards on UPI.", benefits: ["Up to 5% savings on fuel", "Welcome benefits worth ₹2,250", "2X rewards on UPI and retail"], forex: 0, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-wow", name: "IDFC FIRST WOW! Credit Card", bank: "idfc-first", cats: ["lifetime-free", "entry-level", "forex"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "FD-backed lifetime-free card — no credit history needed, zero forex.", benefits: ["Backed by a fixed deposit", "Up to 4X Reward Points", "Zero forex markup"], ltf: true, forex: 0, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-wow-black", name: "IDFC FIRST WOW! Black Credit Card", bank: "idfc-first", cats: ["forex", "lounge"], tier: "mid", url: "https://idfcfirst.bank.in/credit-card", summary: "Upgraded FD-backed card with 4 domestic lounges a year and zero forex.", benefits: ["Welcome benefits ₹5k+ on fee payment", "Up to 16.7% bonus reward points", "4 domestic lounge visits a year"], forex: 0, lounge: { domesticPerYear: 4, internationalPerYear: null, condition: null, verification: "verified" }, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-ashva", name: "IDFC FIRST Ashva Credit Card", bank: "idfc-first", cats: ["premium", "travel", "lounge", "forex"], tier: "premium", url: "https://idfcfirst.bank.in/credit-card", summary: "₹2,999 travel card: 4 domestic + 2 international lounges a quarter, zero forex.", benefits: ["4 domestic & 2 international lounge visits per quarter", "Up to 40X reward points", "Zero forex markup"], joining: 2999, forex: 0, lounge: { domesticPerYear: 16, internationalPerYear: 8, condition: "Per quarter allocation", verification: "verified" }, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-mayura", name: "IDFC FIRST Mayura Credit Card", bank: "idfc-first", cats: ["premium", "travel", "lounge", "forex"], tier: "premium", url: "https://idfcfirst.bank.in/credit-card", summary: "₹5,999 card: 4 domestic + 4 international lounges a quarter, zero forex.", benefits: ["4 domestic & 4 international lounge visits per quarter", "Up to 40X reward points", "Zero forex markup"], joining: 5999, forex: 0, lounge: { domesticPerYear: 16, internationalPerYear: 16, condition: "Per quarter allocation", verification: "verified" }, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-gaj", name: "IDFC FIRST Gaj: Credit Card", bank: "idfc-first", cats: ["super-premium", "forex"], tier: "super-premium", status: "invite-only", url: "https://idfcfirst.bank.in/credit-card", summary: "Invite-only metal card (₹12,500) for private banking customers.", benefits: ["Up to 33.33% value back as reward points", "Zero forex markup"], joining: 12500, forex: 0, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-diamond-reserve", name: "IDFC FIRST Diamond Reserve Credit Card", bank: "idfc-first", cats: ["premium", "lounge", "forex"], tier: "premium", url: "https://idfcfirst.bank.in/credit-card", summary: "₹3,000 card with never-expiring points and lounge access.", benefits: ["Up to 27% never-expiring reward points", "Complimentary lounge access", "Zero forex markup"], joining: 3000, forex: 0, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-private", name: "IDFC FIRST Private Credit Card", bank: "idfc-first", cats: ["super-premium", "lounge", "forex"], tier: "super-premium", status: "invite-only", url: "https://idfcfirst.bank.in/credit-card", summary: "Invite-only card with unlimited global lounge access.", benefits: ["Unlimited global airport lounge access", "40% value back on travel bookings with points", "Zero forex markup"], forex: 0, lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: null, verification: "verified" }, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-indigo", name: "IndiGo IDFC FIRST Dual Credit Card", bank: "idfc-first", networks: ["Mastercard", "RuPay"], cats: ["co-branded", "travel", "upi"], tier: "premium", url: "https://idfcfirst.bank.in/credit-card", summary: "₹4,999 IndiGo co-brand on Mastercard + RuPay in one card.", benefits: ["25,000 IndiGo BluChips voucher", "Mastercard and RuPay in one card", "Zero forex markup"], joining: 4999, forex: 0, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-earn", name: "IDFC FIRST EARN Credit Card", bank: "idfc-first", networks: ["RuPay"], cats: ["upi", "cashback", "entry-level"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "₹499 UPI cashback card.", benefits: ["Up to 1% cashback on UPI spends", "25% off movie tickets", "Up to ₹250 cashback on first transaction"], joining: 499, currency: "Cashback", sources: [SRC.idfcList] }),
  lite({ slug: "idfc-first-swyp", name: "IDFC FIRST SWYP Credit Card", bank: "idfc-first", cats: ["entry-level"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "₹499 card with instant partner discounts.", benefits: ["₹500 gift voucher and joining benefits", "Instant discounts on Zomato, Nykaa, Goibibo"], joining: 499, sources: [SRC.idfcList] }),
  lite({ slug: "idfc-quantum-plus", name: "IDFC FIRST Quantum+ Credit Card", bank: "idfc-first", cats: ["lifetime-free", "cashback", "upi"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "Lifetime-free FD-backed cashback card.", benefits: ["Up to 2% cashback on everyday spends", "1% cashback on UPI spends", "Assured, FD-backed"], ltf: true, currency: "Cashback", sources: [SRC.idfcList] }),
  lite({ slug: "idfc-hello-cashback", name: "IDFC FIRST Hello Cashback Credit Card", bank: "idfc-first", cats: ["cashback", "upi"], tier: "entry", url: "https://idfcfirst.bank.in/credit-card", summary: "UPI-ready cashback card.", benefits: ["Up to 5% cashback worth ₹18,000 a year", "UPI-ready"], currency: "Cashback", sources: [SRC.idfcList] }),

  // ───── American Express ─────
  lite({ slug: "amex-smartearn", name: "American Express SmartEarn Credit Card", bank: "amex", networks: ["Amex"], cats: ["rewards", "shopping", "entry-level"], tier: "entry", url: "https://www.americanexpress.com/in/credit-cards/smart-earn-credit-card/", summary: "₹495 card: 10X MR on Zomato, Ajio, Nykaa, BookMyShow, Uber; 5X on Amazon.", benefits: ["10X Membership Rewards on Zomato, Ajio, Nykaa, BookMyShow, Uber and more", "5X on Amazon", "₹500 Amazon vouchers at ₹1.2L, ₹1.8L and ₹2.4L annual spend", "₹500 welcome cashback on ₹10,000 in 90 days"], annual: 495, waiver: 40000, currency: "Membership Rewards", sources: [SRC.amexList, ["amex-se", "American Express India — SmartEarn", "https://www.americanexpress.com/in/credit-cards/smart-earn-credit-card/", ["fees", "waiver"]]] }),
  lite({ slug: "amex-platinum-reserve", name: "American Express Platinum Reserve Credit Card", bank: "amex", networks: ["Amex"], cats: ["premium", "lounge", "travel"], tier: "premium", url: "https://www.americanexpress.com/in/credit-cards/", summary: "₹10,000 card with 11,000 MR welcome gift, domestic lounges and Taj privileges.", benefits: ["11,000 bonus MR welcome gift", "Complimentary domestic airport lounges", "Taj, SeleQtions and Vivanta privileges"], annual: 10000, currency: "Membership Rewards", sources: [SRC.amexList] }),

  // ───── IndusInd Bank ─────
  ...([
    ["indusind-legend", "IndusInd Bank Legend Credit Card", "Lifetime-free per IndusInd listing.", true, "premium"],
    ["indusind-platinum-aura-edge", "IndusInd Bank Platinum Aura Edge Credit Card", "Lifetime-free per IndusInd listing.", true, "entry"],
    ["indusind-platinum-rupay", "IndusInd Bank Platinum RuPay Credit Card", "Lifetime-free RuPay card per IndusInd listing.", true, "entry"],
    ["indusind-platinum-visa", "IndusInd Bank Platinum Visa Credit Card", "Lifetime-free per IndusInd listing.", true, "entry"],
    ["indusind-tiger", "IndusInd Bank Tiger Credit Card", "Listed as free by IndusInd.", false, "entry"],
    ["indusind-eazydiner-platinum", "EazyDiner IndusInd Bank Platinum Credit Card", "Dining co-brand, listed as free.", false, "entry"],
    ["indusind-eazydiner", "EazyDiner IndusInd Bank Credit Card", "Dining co-brand in IndusInd's premium range.", false, "mid"],
    ["indusind-pinnacle", "IndusInd Bank Pinnacle Credit Card", "Premium IndusInd card.", false, "premium"],
    ["indusind-avios", "IndusInd Bank Avios Visa Infinite Credit Card", "Super-premium travel card earning Avios.", false, "super-premium"],
    ["indusind-samman", "IndusInd Bank Samman Credit Card", "Premium IndusInd card.", false, "mid"],
  ] as const).map(([slug, name, summary, ltf, tier]) =>
    lite({ slug, name, bank: "indusind", networks: slug.includes("rupay") ? ["RuPay"] : slug.includes("visa") || slug.includes("avios") ? ["Visa"] : [], cats: [ltf ? "lifetime-free" : tier === "entry" ? "entry-level" : tier === "super-premium" ? "super-premium" : tier === "premium" ? "premium" : "rewards", ...(slug.includes("eazydiner") ? (["dining", "co-branded"] as CardCategory[]) : []), ...(slug.includes("avios") ? (["travel"] as CardCategory[]) : [])], tier, url: "https://www.indusind.bank.in/in/en/personal/cards/credit-card.html", summary: `${summary} Details not yet verified.`, benefits: [], ltf, sources: [SRC.indList], changes: [] }),
  ),

  // ───── ICICI Bank ─────
  ...([
    ["icici-coral", "ICICI Bank Coral Credit Card", "Lounge access, BookMyShow and INOX offers.", "mid"],
    ["icici-rubyx", "ICICI Bank Rubyx Credit Card", "Welcome vouchers, golf rounds and lounge access.", "mid"],
    ["icici-sapphiro", "ICICI Bank Sapphiro Credit Card", "Lounge access, golf rounds, BookMyShow offer.", "premium"],
    ["icici-emeralde", "ICICI Bank Emeralde Credit Card", "Luxury lifestyle card.", "super-premium"],
    ["icici-platinum-chip", "ICICI Bank Platinum Chip Credit Card", "Rewards on everyday spends.", "entry"],
    ["icici-hpcl-super-saver", "ICICI Bank HPCL Super Saver Credit Card", "Fuel savings at HPCL.", "entry"],
    ["icici-makemytrip", "MakeMyTrip ICICI Bank Credit Card", "Travel co-brand with MakeMyTrip.", "mid"],
    ["icici-times-black", "ICICI Bank Times Black Credit Card", "Luxury lifestyle privileges.", "super-premium"],
    ["icici-adani-one-signature", "Adani One ICICI Bank Signature Credit Card", "Airport experience co-brand.", "premium"],
  ] as const).map(([slug, name, tagline, tier]) =>
    lite({ slug, name, bank: "icici", cats: [tier === "entry" ? (slug.includes("hpcl") ? "fuel" : "entry-level") : tier === "super-premium" ? "super-premium" : tier === "premium" ? "premium" : "rewards", ...(slug.includes("makemytrip") || slug.includes("adani") ? (["travel", "co-branded"] as CardCategory[]) : [])], tier, url: "https://www.icici.bank.in/personal-banking/cards/credit-card", summary: `${tagline} ICICI publishes fees in its MITC — not yet captured here.`, benefits: [tagline], sources: [SRC.iciciList] }),
  ),

  // ───── Axis Bank ─────
  lite({ slug: "axis-ace", name: "Axis Bank ACE Credit Card", bank: "axis", cats: ["cashback", "utility", "entry-level"], tier: "entry", url: "https://www.axis.bank.in/cards/credit-card", summary: "₹499 bill-payment cashback card: 5% on utilities via Google Pay, 4% on Swiggy/Zomato/Ola, 1.5% elsewhere.", benefits: ["5% cashback on utility bills & recharges via Google Pay", "4% on Swiggy, Zomato & Ola; 1.5% on other spends", "4 domestic lounge visits, 1% fuel surcharge waiver"], annual: 499, currency: "Cashback", drawbacks: ["Cashback caps not verified in this record — check Axis T&C"], sources: [SRC.axisList, SRC.axisOld] }),
  lite({ slug: "axis-cashback", name: "Axis Bank Cashback Credit Card", bank: "axis", cats: ["cashback", "shopping"], tier: "mid", url: "https://www.axis.bank.in/cards/credit-card", summary: "₹1,000 cashback card: up to 7% online, 0.75% retail/travel; waived at ₹4 lakh.", benefits: ["Up to 7% cashback on eligible online spends", "0.75% on retail or travel", "0.5% on utilities"], annual: 1000, waiver: 400000, currency: "Cashback", sources: [SRC.axisOld] }),
  lite({ slug: "axis-horizon", name: "Axis Bank Horizon Credit Card", bank: "axis", cats: ["travel", "lounge"], tier: "mid", url: "https://www.axis.bank.in/cards/credit-card", summary: "₹3,000 travel card: 5 EDGE Miles per ₹100 on Travel EDGE and airline websites.", benefits: ["5 EDGE Miles per ₹100 on Travel EDGE & airline websites", "Domestic & international lounge access", "Welcome & renewal EDGE Miles"], annual: 3000, currency: "EDGE Miles", changes: [{ date: "2026-04-02", title: "Accor, Marriott and Qatar removed as transfer partners", current: "New partners added at weaker ratios", impact: "negative", sourceId: "horizon-tb", verification: "reported" }], sources: [SRC.axisOld, ["horizon-tb", "TradeBrains — Axis Horizon devalued (Apr 2026)", "https://tradebrains.in/money/axis-bank-horizon-credit-card-got-devalued-3-best-alternative-cards-with-better-perks-and-higher-rewards-to-consider/", ["transfer partners"], 3]] }),
  lite({ slug: "axis-magnus", name: "Axis Bank Magnus Credit Card", bank: "axis", cats: ["super-premium", "travel", "lounge"], tier: "super-premium", url: "https://www.axis.bank.in/cards/credit-card", summary: "₹12,500 flagship: 5X EDGE points via Travel EDGE and unlimited lounges. Hit hard by the April 2026 transfer-partner changes.", benefits: ["Choice of ₹12,500 voucher", "5X EDGE Reward Points via Travel EDGE", "Unlimited lounge access"], annual: 12500, currency: "EDGE Reward Points", lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: null, verification: "verified" }, changes: [{ date: "2026-04-02", title: "Transfer partners removed and ratio cut", current: "Accor/Marriott/Qatar removed; standalone Magnus ratio reported cut from 5:2 to 5:1", impact: "negative", sourceId: "magnus-ct", verification: "reported" }], sources: [SRC.axisNri, ["magnus-ct", "CardTrail — Axis Magnus devaluation 2026", "https://cardtrail.in/news/axis-magnus-devaluation-2026-update", ["changes"], 3]] }),
  lite({ slug: "axis-freecharge-plus", name: "Axis Bank Freecharge Plus Credit Card", bank: "axis", cats: ["cashback", "co-branded", "entry-level"], tier: "entry", url: "https://www.axis.bank.in/cards/credit-card/axis-bank-freecharge-plus-credit-card", summary: "₹350 card with 5% cashback on Freecharge; first year free, waived at ₹50,000.", benefits: ["5% cashback on Freecharge spends", "First year free"], annual: 350, waiver: 50000, currency: "Cashback", sources: [["axis-fc", "Axis Bank — Freecharge Plus Credit Card", "https://www.axis.bank.in/cards/credit-card/axis-bank-freecharge-plus-credit-card", ["fees", "cashback"]]] }),
  ...([
    ["axis-my-zone", "Axis Bank MY Zone Credit Card", "entry"],
    ["axis-neo", "Axis Bank Neo Credit Card", "entry"],
    ["axis-select", "Axis Bank Select Credit Card", "premium"],
    ["axis-privilege", "Axis Bank Privilege Credit Card", "mid"],
    ["axis-indigo", "IndiGo Axis Bank Credit Card", "mid"],
    ["axis-indigo-premium", "IndiGo Axis Bank Premium Credit Card", "premium"],
    ["axis-indianoil", "IndianOil Axis Bank Credit Card", "entry"],
  ] as const).map(([slug, name, tier]) =>
    lite({ slug, name, bank: "axis", cats: [slug.includes("indigo") ? "travel" : slug.includes("indianoil") ? "fuel" : tier === "entry" ? "entry-level" : tier === "premium" ? "premium" : "rewards", ...(slug.includes("indigo") || slug.includes("indianoil") ? (["co-branded"] as CardCategory[]) : [])], tier, url: "https://www.axis.bank.in/cards/credit-card", summary: "Listed on Axis Bank's credit card page. Fees and benefits not yet verified.", benefits: [], sources: [SRC.axisList] }),
  ),
];

// Axis listing badges these cards "Lifetime free" (Dec 2026). Shown as such, with a note to confirm in the MITC.
for (const c of catalogCards) {
  if (["axis-privilege", "axis-my-zone", "axis-neo"].includes(c.slug)) {
    c.fees = { ...c.fees, joining: 0, annual: 0, lifetimeFree: true, waiverNote: "Axis listing shows a 'Lifetime free' badge — may be a current offer; confirm in the MITC." };
    c.categories = [...c.categories, "lifetime-free"];
    c.notVerified = c.notVerified.filter((f) => f !== "Annual fee");
    c.conflicts = [{ field: "Annual fee", detail: "Listing badge says lifetime free; the card's fee schedule was not reviewed." }];
  }
}
