import type { CreditCard, SpendCategory } from "./types";
import { SPEND_CATEGORIES, type SpendProfile } from "./spend";

export const GST = 0.18;

export interface CategoryResult {
  category: SpendCategory;
  spend: number;
  reward: number; // monthly ₹ after caps
  rate: number | null;
  modelled: boolean;
  capped: boolean;
  label?: string;
  note?: string;
  reported?: boolean;
}

export interface CalcResult {
  slug: string;
  monthlySpend: number;
  annualSpend: number;
  categories: CategoryResult[];
  monthlyReward: number;
  annualReward: number;
  milestoneValue: number;
  milestonesHit: string[];
  feeCost: number | null; // annual incl. GST, after waiver
  feeWaived: boolean;
  forexCost: number | null;
  net: number;
  effectiveRate: number; // % of total spend (gross, before fees)
  coverage: number; // share of spend that could be modelled (0–1)
  unmodelled: SpendCategory[];
  capsHit: string[];
  usesReportedData: boolean;
  usesEstimate: boolean;
  rankable: boolean;
}

/**
 * Deterministic reward estimate. No AI, no network — pure function of the card data and the spend profile.
 * Caps are applied proportionally inside each cap group, then dynamic caps, then any total cap.
 */
export function calculate(card: CreditCard, profile: SpendProfile, opts: { assumeZero?: SpendCategory[] } = {}): CalcResult {
  const rules = card.rewards.rules;
  const cats: CategoryResult[] = [];
  const groupTotals: Record<string, number> = {};
  const capsHit: string[] = [];
  let usesReported = card.rewards.pointValueVerification === "reported";

  for (const { key } of SPEND_CATEGORIES) {
    const spend = profile[key] ?? 0;
    if (spend <= 0) continue;
    const rule = rules[key];
    if ((!rule || rule.rate === null) && opts.assumeZero?.includes(key)) {
      cats.push({ category: key, spend, reward: 0, rate: 0, modelled: true, capped: false, note: "Rate not verified — counted as 0 for this ranking." });
      continue;
    }
    if (!rule || rule.rate === null) {
      cats.push({ category: key, spend, reward: 0, rate: null, modelled: false, capped: false, note: rule?.note });
      continue;
    }
    let reward: number;
    if (rule.spendCap !== undefined && spend > rule.spendCap) {
      reward = (rule.spendCap * rule.rate) / 100 + ((spend - rule.spendCap) * (rule.overflowRate ?? 0)) / 100;
    } else {
      reward = (spend * rule.rate) / 100;
    }
    if (rule.verification === "reported") usesReported = true;
    cats.push({ category: key, spend, reward, rate: rule.rate, modelled: true, capped: false, label: rule.label, note: rule.note, reported: rule.verification === "reported" });
    if (rule.capGroup) groupTotals[rule.capGroup] = (groupTotals[rule.capGroup] ?? 0) + reward;
  }

  const groups = card.rewards.capGroups ?? {};
  const scaleGroup = (g: string, cap: number) => {
    const total = groupTotals[g] ?? 0;
    if (total <= cap) return;
    const f = total > 0 ? cap / total : 0;
    for (const c of cats) if (rules[c.category]?.capGroup === g) { c.reward *= f; c.capped = true; }
    groupTotals[g] = cap;
    capsHit.push(groups[g].label);
  };
  // fixed caps first
  for (const [g, def] of Object.entries(groups)) if (def.monthlyCap !== undefined) scaleGroup(g, def.monthlyCap);
  // dynamic caps (e.g. Airtel Axis: utilities capped at 1× base cashback)
  for (const [g, def] of Object.entries(groups)) {
    if (def.multipleOfGroup) scaleGroup(g, (groupTotals[def.multipleOfGroup.group] ?? 0) * def.multipleOfGroup.multiple);
  }
  let monthlyReward = cats.reduce((a, c) => a + c.reward, 0);
  if (card.rewards.totalMonthlyCap !== undefined && monthlyReward > card.rewards.totalMonthlyCap) {
    const f = card.rewards.totalMonthlyCap / monthlyReward;
    cats.forEach((c) => { c.reward *= f; if (c.reward > 0) c.capped = true; });
    monthlyReward = card.rewards.totalMonthlyCap;
    capsHit.push(`Overall cap ₹${card.rewards.totalMonthlyCap.toLocaleString("en-IN")}/month`);
  }

  const monthlySpend = cats.reduce((a, c) => a + c.spend, 0);
  const annualSpend = monthlySpend * 12;

  // milestones
  let milestoneValue = 0;
  const milestonesHit: string[] = [];
  let usesEstimate = card.rewards.pointValueVerification === "estimate";
  for (const m of card.milestones) {
    const basisMonthly = m.basis ? m.basis.reduce((a, k) => a + (profile[k] ?? 0), 0) : monthlySpend;
    const periodSpend = m.period === "month" ? basisMonthly : m.period === "quarter" ? basisMonthly * 3 : basisMonthly * 12;
    if (periodSpend >= m.spend) {
      const times = m.period === "month" ? 12 : m.period === "quarter" ? 4 : 1;
      milestoneValue += m.value * times;
      milestonesHit.push(m.label);
      if (m.verification === "estimate") usesEstimate = true;
    }
  }

  // fees
  const f = card.fees;
  let feeCost: number | null = null;
  let feeWaived = false;
  if (f.lifetimeFree) feeCost = 0;
  else if (f.annual !== null) {
    feeWaived = f.waiverSpend !== null && annualSpend - (profile.rent ?? 0) * 12 >= f.waiverSpend;
    feeCost = feeWaived ? 0 : f.annual * (1 + GST);
  }

  // forex
  const intl = (profile.international ?? 0) * 12;
  const forexCost = intl === 0 ? 0 : f.forexMarkup === null ? null : (intl * f.forexMarkup * (1 + GST)) / 100;

  const annualReward = monthlyReward * 12;
  const gross = annualReward + milestoneValue;
  const net = gross - (feeCost ?? 0) - (forexCost ?? 0);
  const modelledSpend = cats.filter((c) => c.modelled).reduce((a, c) => a + c.spend, 0);
  const coverage = monthlySpend > 0 ? modelledSpend / monthlySpend : 0;
  const hasValue = card.rewards.pointValue !== null || card.rewards.pointValueVerification === "reported";

  return {
    slug: card.slug,
    monthlySpend,
    annualSpend,
    categories: cats,
    monthlyReward,
    annualReward,
    milestoneValue,
    milestonesHit,
    feeCost,
    feeWaived,
    forexCost,
    net,
    effectiveRate: annualSpend > 0 ? (gross / annualSpend) * 100 : 0,
    coverage,
    unmodelled: cats.filter((c) => !c.modelled).map((c) => c.category),
    capsHit,
    usesReportedData: usesReported,
    usesEstimate,
    rankable: hasValue && coverage >= 0.75 && feeCost !== null,
  };
}

/** Headline "up to" and "realistic" rates shown on profile pages. */
export function headlineRates(card: CreditCard) {
  const rates = Object.values(card.rewards.rules)
    .map((r) => r?.rate)
    .filter((r): r is number => typeof r === "number" && r > 0);
  if (!rates.length) return { max: null as number | null, base: null as number | null };
  const base = card.rewards.rules.offline?.rate ?? card.rewards.rules.grocery?.rate ?? null;
  return { max: Math.max(...rates), base };
}
