import type { CreditCard, SpendCategory } from "./types";
import { calculate, type CalcResult } from "./rewards";
import { PROFILES, type SpendProfile } from "./spend";

export interface Weights {
  netValue: number;
  rewardRate: number;
  feeAffordability: number;
  categoryBenefit: number;
  eligibility: number;
}

export const DEFAULT_WEIGHTS: Weights = { netValue: 0.35, rewardRate: 0.25, feeAffordability: 0.15, categoryBenefit: 0.15, eligibility: 0.1 };

export interface BestCategory {
  slug: string;
  title: string;
  blurb: string;
  profile: keyof typeof PROFILES;
  focus: SpendCategory[];
  filter?: (c: CreditCard) => boolean;
  weights?: Partial<Weights>;
  /** use lounge score instead of category benefit */
  lounge?: boolean;
  requireForex?: boolean;
  assumeZero?: SpendCategory[];
  caveat?: string;
}

const isActive = (c: CreditCard) => c.status === "active" || c.status === "invite-only";
const annualFee = (c: CreditCard) => (c.fees.lifetimeFree ? 0 : c.fees.annual ?? Infinity);

export const BEST_CATEGORIES: BestCategory[] = [
  { slug: "cashback", title: "Best cashback credit card", blurb: "Highest net cashback after caps and fees on an everyday ₹40,000/month profile.", profile: "general", focus: ["amazon", "flipkart", "foodDelivery", "onlineShopping", "grocery"], filter: (c) => c.categories.includes("cashback"), weights: { netValue: 0.45, rewardRate: 0.2, feeAffordability: 0.15, categoryBenefit: 0.1, eligibility: 0.1 } },
  { slug: "lifetime-free", title: "Best lifetime-free credit card", blurb: "No joining or annual fee, ranked on everyday value.", profile: "general", focus: ["grocery", "dining", "travel"], filter: (c) => c.fees.lifetimeFree },
  { slug: "beginners", title: "Best credit card for beginners", blurb: "Annual fee ≤ ₹1,000, open applications, ranked on a ₹15,000/month starter profile.", profile: "starter", focus: ["amazon", "foodDelivery", "grocery"], filter: (c) => annualFee(c) <= 1000 && c.status === "active" && (c.eligibility.minIncomeAnnual ?? 0) <= 600000, weights: { netValue: 0.3, rewardRate: 0.2, feeAffordability: 0.2, categoryBenefit: 0.1, eligibility: 0.2 } },
  { slug: "students", title: "Best options for students", blurb: "Lowest barriers: lifetime-free or ≤ ₹500 fee. Banks still need income proof or an FD for most cards.", profile: "starter", focus: ["foodDelivery", "onlineShopping"], filter: (c) => annualFee(c) <= 500 && c.status === "active", weights: { netValue: 0.25, rewardRate: 0.15, feeAffordability: 0.3, categoryBenefit: 0.1, eligibility: 0.2 }, caveat: "Very few Indian cards are issued to students without income; FD-backed cards are the usual route." },
  { slug: "online-shopping", title: "Best for online shopping", blurb: "Online-heavy ₹40,000/month across Amazon, Flipkart, food delivery and other sites.", profile: "online", focus: ["amazon", "flipkart", "onlineShopping", "foodDelivery"] },
  { slug: "amazon", title: "Best for Amazon shopping", blurb: "₹15,000/month on Amazon.", profile: "amazon", focus: ["amazon"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "flipkart", title: "Best for Flipkart shopping", blurb: "₹15,000/month on Flipkart.", profile: "flipkart", focus: ["flipkart"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "food-delivery", title: "Best for Swiggy & Zomato", blurb: "₹12,000/month on food delivery.", profile: "food", focus: ["foodDelivery"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "grocery", title: "Best for groceries", blurb: "₹15,000/month on groceries.", profile: "grocery", focus: ["grocery"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "dining", title: "Best for dining", blurb: "₹12,000/month eating out.", profile: "dining", focus: ["dining"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "fuel", title: "Best fuel credit card", blurb: "₹8,000/month on fuel. Co-brand cards assume you fill at that brand's pumps.", profile: "fuel", focus: ["fuel"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "utilities", title: "Best for utility bills", blurb: "₹8,000/month on bills.", profile: "utilities", focus: ["utilities"], weights: { netValue: 0.3, rewardRate: 0.15, feeAffordability: 0.15, categoryBenefit: 0.3, eligibility: 0.1 } },
  { slug: "travel", title: "Best travel credit card", blurb: "₹80,000/month with ₹30,000 on flights and hotels and ₹10,000 abroad. Forex cost deducted where known.", profile: "travel", focus: ["travel", "international"], assumeZero: ["international"] },
  { slug: "international", title: "Best for international spending", blurb: "₹30,000/month abroad. Only cards with a verified forex markup are ranked.", profile: "international", focus: ["international"], requireForex: true, assumeZero: ["international", "travel"], weights: { netValue: 0.5, rewardRate: 0.1, feeAffordability: 0.15, categoryBenefit: 0.15, eligibility: 0.1 } },
  { slug: "domestic-lounge", title: "Best for domestic airport lounges", blurb: "Ranked on verified domestic lounge entitlement, adjusted for spend conditions and fee.", profile: "general", focus: [], lounge: true, filter: (c) => c.lounge.domesticPerYear !== null && c.lounge.domesticPerYear !== 0, weights: { netValue: 0.15, rewardRate: 0.1, feeAffordability: 0.2, categoryBenefit: 0.45, eligibility: 0.1 } },
  { slug: "premium", title: "Best premium credit card", blurb: "Premium and super-premium tiers on a ₹2 lakh/month profile.", profile: "high", focus: ["travel", "dining"], filter: (c) => c.tier === "premium" || c.tier === "super-premium" },
  { slug: "high-spenders", title: "Best for high spenders", blurb: "All cards on a ₹2 lakh/month profile — fees matter less here.", profile: "high", focus: ["travel", "onlineShopping", "dining"], weights: { netValue: 0.5, rewardRate: 0.25, feeAffordability: 0.05, categoryBenefit: 0.1, eligibility: 0.1 } },
  { slug: "low-fee", title: "Best card with a low annual fee", blurb: "Annual fee ≤ ₹500 (or free), everyday profile.", profile: "general", focus: ["grocery", "onlineShopping"], filter: (c) => annualFee(c) <= 500 },
  { slug: "reward-points", title: "Best reward points card", blurb: "Points and miles cards on an everyday profile, at the stated point value.", profile: "general", focus: ["travel", "dining"], filter: (c) => c.rewards.currency !== "Cashback" },
  { slug: "upi", title: "Best for UPI spends", blurb: "RuPay credit cards linked to UPI.", profile: "upi", focus: ["upi"], filter: (c) => c.networks.includes("RuPay") },
];

export interface ScoredCard {
  card: CreditCard;
  calc: CalcResult;
  score: number;
  parts: Record<keyof Weights, number>;
  focusRate: number;
}

const norm = (v: number, min: number, max: number) => (max === min ? 100 : ((v - min) / (max - min)) * 100);

export function eligibilityScore(c: CreditCard) {
  if (c.status === "invite-only") return 10;
  const inc = c.eligibility.minIncomeAnnual;
  if (inc === null) return 60;
  if (inc <= 300000) return 100;
  if (inc <= 600000) return 80;
  if (inc <= 1200000) return 60;
  if (inc <= 2400000) return 40;
  return 20;
}

export function loungeScore(c: CreditCard) {
  const d = c.lounge.domesticPerYear;
  const base = d === "unlimited" ? 100 : typeof d === "number" ? Math.min(100, d * 8) : 0;
  const gated = c.lounge.condition && /spend|spent/i.test(c.lounge.condition) ? 0.7 : 1;
  return base * gated;
}

function focusRateOf(calc: CalcResult, focus: SpendCategory[]) {
  const rows = calc.categories.filter((c) => focus.includes(c.category) && c.modelled);
  const spend = rows.reduce((a, r) => a + r.spend, 0);
  return spend > 0 ? (rows.reduce((a, r) => a + r.reward, 0) / spend) * 100 : 0;
}

export function rankCards(all: CreditCard[], cat: BestCategory, profileOverride?: SpendProfile) {
  const profile = profileOverride ?? PROFILES[cat.profile].spend;
  const w = { ...DEFAULT_WEIGHTS, ...cat.weights };
  const candidates = all.filter(isActive).filter(cat.filter ?? (() => true));
  const evaluated = candidates.map((card) => ({ card, calc: calculate(card, profile, { assumeZero: cat.assumeZero }) }));
  const rankable = evaluated.filter(({ card, calc }) => calc.rankable && (!cat.requireForex || card.fees.forexMarkup !== null) && (cat.focus.length === 0 || focusRateOf(calc, cat.focus) > 0 || cat.lounge));
  const excluded = evaluated.filter((e) => !rankable.includes(e));

  const nets = rankable.map((r) => r.calc.net);
  const rates = rankable.map((r) => r.calc.effectiveRate);
  const focusRates = rankable.map((r) => (cat.lounge ? loungeScore(r.card) : focusRateOf(r.calc, cat.focus)));

  const scored: ScoredCard[] = rankable.map((r, i) => {
    const fee = r.calc.feeCost ?? 0;
    const parts = {
      netValue: norm(nets[i], Math.min(...nets), Math.max(...nets)),
      rewardRate: norm(rates[i], Math.min(...rates), Math.max(...rates)),
      feeAffordability: 100 * (1 - Math.min(fee, 15000) / 15000),
      categoryBenefit: cat.lounge ? focusRates[i] : norm(focusRates[i], Math.min(...focusRates), Math.max(...focusRates)),
      eligibility: eligibilityScore(r.card),
    };
    const score = (Object.keys(w) as (keyof Weights)[]).reduce((a, k) => a + parts[k] * w[k], 0);
    return { ...r, parts, score, focusRate: cat.lounge ? loungeScore(r.card) : focusRates[i] };
  });
  scored.sort((a, b) => b.score - a.score);
  return { scored, excluded, weights: w, profile };
}

export function pickHighlights(scored: ScoredCard[]) {
  const winner = scored[0];
  const runnerUp = scored[1];
  const budget = [...scored].filter((s) => s !== winner && (s.calc.feeCost ?? 0) <= 600).sort((a, b) => b.score - a.score)[0];
  const premium = [...scored].filter((s) => s !== winner && (s.card.tier === "premium" || s.card.tier === "super-premium")).sort((a, b) => b.score - a.score)[0];
  return { winner, runnerUp, budget, premium };
}
