import { describe, expect, it } from "vitest";
import { calculate } from "./rewards";
import { cardBySlug, cards } from "@/data/cards";
import { BEST_CATEGORIES, rankCards } from "./scoring";

const card = (s: string) => {
  const c = cardBySlug(s);
  if (!c) throw new Error(s);
  return c;
};

describe("calculate", () => {
  it("applies the HDFC Millennia 5% cap of ₹1,000/month", () => {
    const r = calculate(card("hdfc-millennia"), { amazon: 30000 });
    expect(r.monthlyReward).toBeCloseTo(1000);
    expect(r.capsHit.length).toBe(1);
  });

  it("SBI Cashback: online + offline caps and ₹4,000 total", () => {
    const r = calculate(card("sbi-cashback"), { onlineShopping: 100000, offline: 300000 });
    expect(r.monthlyReward).toBeCloseTo(4000);
    const small = calculate(card("sbi-cashback"), { onlineShopping: 10000, offline: 10000 });
    expect(small.monthlyReward).toBeCloseTo(600);
  });

  it("waives the fee when annual spend crosses the threshold", () => {
    const r = calculate(card("sbi-cashback"), { onlineShopping: 20000 }); // 2.4L/yr ≥ 2L
    expect(r.feeWaived).toBe(true);
    expect(r.feeCost).toBe(0);
    const r2 = calculate(card("sbi-cashback"), { onlineShopping: 10000 });
    expect(r2.feeCost).toBeCloseTo(999 * 1.18);
  });

  it("Airtel Axis utility cashback is capped at the base cashback earned", () => {
    const r = calculate(card("airtel-axis"), { utilities: 5000, offline: 10000 });
    // base 1% of 10,000 = 100 → utility 10% of 5,000 = 500 capped to 100
    expect(r.monthlyReward).toBeCloseTo(200);
  });

  it("Axis Atlas travel overflow above ₹2 lakh earns the base rate", () => {
    const r = calculate(card("axis-atlas"), { travel: 300000 });
    expect(r.monthlyReward).toBeCloseTo(10000 + 2000);
  });

  it("excludes unverified categories from coverage", () => {
    const r = calculate(card("amazon-pay-icici"), { amazon: 10000, rent: 10000 });
    expect(r.coverage).toBeCloseTo(0.5);
    expect(r.rankable).toBe(false);
  });

  it("counts SimplyCLICK milestones on online spend only", () => {
    const r = calculate(card("sbi-simplyclick"), { onlineShopping: 17000, offline: 50000 });
    expect(r.milestoneValue).toBe(4000);
    const r2 = calculate(card("sbi-simplyclick"), { onlineShopping: 5000, offline: 50000 });
    expect(r2.milestoneValue).toBe(0);
  });

  it("deducts forex markup with GST", () => {
    const r = calculate(card("amazon-pay-icici"), { international: 10000 });
    expect(r.forexCost).toBeCloseTo(120000 * 0.0199 * 1.18);
  });
});

describe("rankCards", () => {
  it("produces a ranking for every best category without throwing", () => {
    for (const cat of BEST_CATEGORIES) {
      const { scored } = rankCards(cards, cat);
      for (const s of scored) expect(Number.isFinite(s.score)).toBe(true);
    }
  });
  it("never ranks cards without a verified point value", () => {
    const { scored } = rankCards(cards, BEST_CATEGORIES[1]);
    const unvalued = cards.filter((c) => c.rewards.pointValue === null && c.rewards.pointValueVerification !== "reported");
    expect(unvalued.length).toBeGreaterThan(0);
    for (const c of unvalued) expect(scored.find((s) => s.card.slug === c.slug)).toBeUndefined();
  });
});
