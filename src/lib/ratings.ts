import type { CreditCard } from "./types";
import { calculate } from "./rewards";
import { PROFILES } from "./spend";
import { eligibilityScore, loungeScore } from "./scoring";

export interface Rating {
  key: string;
  label: string;
  value: number | null; // 0–5, one decimal
  basis: string;
}

const clamp5 = (n: number) => Math.max(0, Math.min(5, Math.round(n * 10) / 10));

/**
 * Explainable ratings. Each is relative to the best card in the database on the same reference profile,
 * so a 5.0 means "best we track", not "perfect". Formulas are listed on /methodology.
 */
export function computeRatings(card: CreditCard, all: CreditCard[]): Rating[] {
  const rel = (profile: keyof typeof PROFILES, pick: (c: ReturnType<typeof calculate>) => number) => {
    const mine = calculate(card, PROFILES[profile].spend);
    if (!mine.rankable) return null;
    const best = Math.max(...all.map((c) => calculate(c, PROFILES[profile].spend)).filter((r) => r.rankable).map(pick));
    return best > 0 ? clamp5((Math.max(pick(mine), 0) / best) * 5) : null;
  };
  const value = rel("general", (r) => r.net);
  const rewards = rel("general", (r) => r.effectiveRate);
  const cashback = card.rewards.currency === "Cashback" ? rel("online", (r) => r.effectiveRate) : null;
  const travelRate = rel("travel", (r) => r.net);
  const travel = travelRate === null ? null : clamp5(travelRate * 0.7 + (loungeScore(card) / 100) * 5 * 0.3);
  const premium = rel("high", (r) => r.net);
  const fee = card.fees.lifetimeFree ? 0 : card.fees.annual;
  const beginner = fee === null ? null : clamp5(((1 - Math.min(fee, 5000) / 5000) * 0.6 + (eligibilityScore(card) / 100) * 0.4) * 5);
  const parts = [value, rewards, travel, beginner].filter((x): x is number => x !== null);
  const overall = parts.length >= 3 ? clamp5(parts.reduce((a, b) => a + b, 0) / parts.length) : null;

  return [
    { key: "overall", label: "Overall", value: overall, basis: "Average of value, rewards, travel and beginner ratings (needs at least 3)." },
    { key: "value", label: "Value for money", value, basis: "Net annual value on the Everyday ₹40k/month profile vs. the best card tracked." },
    { key: "rewards", label: "Rewards", value: rewards, basis: "Effective reward rate on the Everyday profile vs. the best card tracked." },
    { key: "cashback", label: "Cashback", value: cashback, basis: "Cashback cards only: effective rate on the Online-heavy profile." },
    { key: "travel", label: "Travel", value: travel, basis: "70% net value on the Traveller profile + 30% verified lounge entitlement." },
    { key: "beginner", label: "Beginner suitability", value: beginner, basis: "60% low annual fee + 40% income accessibility." },
    { key: "premium", label: "Premium-user suitability", value: premium, basis: "Net annual value on the ₹2 lakh/month profile vs. the best card tracked." },
  ];
}
