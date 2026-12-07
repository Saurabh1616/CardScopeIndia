"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import clsx from "clsx";
import type { CreditCard, SpendCategory } from "@/lib/types";
import { calculate } from "@/lib/rewards";
import { inr, SPEND_CATEGORIES, type SpendProfile } from "@/lib/spend";
import { CardArt } from "./CardArt";
import { feeLabel } from "./CardTile";

interface Answers {
  monthly: number;
  focus: SpendCategory[];
  platforms: string[];
  income: number; // annual
  employment: "salaried" | "self-employed";
  maxFee: number;
  travel: "never" | "domestic" | "frequent" | "international";
  lounge: boolean;
  pref: "cashback" | "points" | "any";
  upi: boolean;
}

const INCOME = [
  { v: 250000, l: "Under ₹3 lakh" },
  { v: 450000, l: "₹3–6 lakh" },
  { v: 900000, l: "₹6–12 lakh" },
  { v: 1800000, l: "₹12–24 lakh" },
  { v: 3000000, l: "₹24–36 lakh" },
  { v: 5000000, l: "₹36 lakh +" },
];
const FEES = [{ v: 0, l: "Free only" }, { v: 500, l: "Up to ₹500" }, { v: 1000, l: "Up to ₹1,000" }, { v: 2500, l: "Up to ₹2,500" }, { v: 5000, l: "Up to ₹5,000" }, { v: 1e9, l: "Any fee" }];
const FOCUS: { k: SpendCategory; l: string }[] = [
  { k: "onlineShopping", l: "Online shopping" }, { k: "foodDelivery", l: "Food delivery" }, { k: "grocery", l: "Groceries" }, { k: "dining", l: "Dining out" },
  { k: "travel", l: "Travel" }, { k: "fuel", l: "Fuel" }, { k: "utilities", l: "Bills" }, { k: "offline", l: "In-store shopping" },
];
const PLATFORMS = ["Amazon", "Flipkart", "Swiggy / Zomato", "Myntra / others"];

/** Turn answers into a monthly spend profile. 65% goes to chosen focus areas, the rest to groceries and in-store. */
export function buildProfile(a: Answers): SpendProfile {
  const p: SpendProfile = {};
  const add = (k: SpendCategory, v: number) => (p[k] = (p[k] ?? 0) + v);
  let budget = a.monthly;
  if (a.upi) { add("upi", Math.round(a.monthly * 0.15)); budget -= Math.round(a.monthly * 0.15); }
  if (a.travel === "international") { add("international", Math.round(budget * 0.15)); budget -= Math.round(budget * 0.15); }
  const focus = a.focus.length ? a.focus : ["grocery", "offline"];
  const share = (budget * 0.65) / focus.length;
  for (const f of focus) {
    if (f === "onlineShopping" && a.platforms.length) {
      const plats = a.platforms.filter((x) => x !== "Swiggy / Zomato");
      const each = share / Math.max(plats.length, 1);
      if (!plats.length) add("onlineShopping", share);
      for (const pl of plats) add(pl === "Amazon" ? "amazon" : pl === "Flipkart" ? "flipkart" : "onlineShopping", each);
    } else add(f as SpendCategory, share);
  }
  if (a.platforms.includes("Swiggy / Zomato") && !focus.includes("foodDelivery")) add("foodDelivery", budget * 0.05);
  const rest = a.monthly - Object.values(p).reduce<number>((x, y) => x + (y ?? 0), 0);
  add("grocery", rest * 0.5);
  add("offline", rest * 0.5);
  for (const k of Object.keys(p) as SpendCategory[]) p[k] = Math.round(p[k]!);
  return p;
}

export function CardFinder({ cards }: { cards: CreditCard[] }) {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ monthly: 30000, focus: [], platforms: [], income: 900000, employment: "salaried", maxFee: 1000, travel: "domestic", lounge: false, pref: "any", upi: false });
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA({ ...a, [k]: v });
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const profile = useMemo(() => buildProfile(a), [a]);
  const results = useMemo(() => {
    const eligible = cards.filter((c) => {
      if (c.status !== "active") return false;
      const fee = c.fees.lifetimeFree ? 0 : c.fees.annual;
      if (fee === null || fee > a.maxFee) return false;
      if (c.eligibility.minIncomeAnnual && c.eligibility.minIncomeAnnual > a.income) return false;
      if (a.lounge && !(c.lounge.domesticPerYear && c.lounge.domesticPerYear !== 0)) return false;
      if (a.upi && !c.networks.includes("RuPay")) return false;
      return true;
    });
    return eligible
      .map((card) => {
        const r = calculate(card, profile);
        const prefBonus = a.pref === "any" ? 0 : (a.pref === "cashback") === (card.rewards.currency === "Cashback") ? Math.abs(r.net) * 0.1 : 0;
        return { card, r, score: r.net + prefBonus };
      })
      .filter((x) => x.r.rankable)
      .sort((x, y) => y.score - x.score)
      .slice(0, 5);
  }, [cards, a, profile]);

  const steps = [
    {
      t: "How much do you spend on cards each month?",
      body: (
        <div>
          <p className="num text-4xl font-semibold">{inr(a.monthly)}</p>
          <input type="range" min={5000} max={300000} step={5000} value={a.monthly} onChange={(e) => set("monthly", Number(e.target.value))} className="mt-6 w-full" aria-label="Monthly spend" />
          <div className="mt-1 flex justify-between text-xs text-muted"><span>₹5k</span><span>₹3L</span></div>
        </div>
      ),
    },
    {
      t: "Where does most of it go?",
      body: (
        <div>
          <Chips options={FOCUS.map((f) => ({ v: f.k, l: f.l }))} selected={a.focus} onToggle={(v) => set("focus", toggle(a.focus, v as SpendCategory))} />
          <p className="mt-6 text-sm text-muted">Which apps do you shop on?</p>
          <div className="mt-2"><Chips options={PLATFORMS.map((p) => ({ v: p, l: p }))} selected={a.platforms} onToggle={(v) => set("platforms", toggle(a.platforms, v))} /></div>
        </div>
      ),
    },
    {
      t: "About you",
      body: (
        <div className="space-y-6">
          <div><p className="mb-2 text-sm text-muted">Annual income</p><Chips single options={INCOME.map((i) => ({ v: String(i.v), l: i.l }))} selected={[String(a.income)]} onToggle={(v) => set("income", Number(v))} /></div>
          <div><p className="mb-2 text-sm text-muted">Employment</p><Chips single options={[{ v: "salaried", l: "Salaried" }, { v: "self-employed", l: "Self-employed" }]} selected={[a.employment]} onToggle={(v) => set("employment", v as Answers["employment"])} /></div>
          <div><p className="mb-2 text-sm text-muted">Highest annual fee you&apos;d pay</p><Chips single options={FEES.map((f) => ({ v: String(f.v), l: f.l }))} selected={[String(a.maxFee)]} onToggle={(v) => set("maxFee", Number(v))} /></div>
        </div>
      ),
    },
    {
      t: "Travel and preferences",
      body: (
        <div className="space-y-6">
          <div><p className="mb-2 text-sm text-muted">How often do you travel?</p><Chips single options={[{ v: "never", l: "Rarely" }, { v: "domestic", l: "A few domestic trips" }, { v: "frequent", l: "Frequent domestic" }, { v: "international", l: "International too" }]} selected={[a.travel]} onToggle={(v) => set("travel", v as Answers["travel"])} /></div>
          <div><p className="mb-2 text-sm text-muted">Must have airport lounge access?</p><Chips single options={[{ v: "no", l: "Not needed" }, { v: "yes", l: "Yes" }]} selected={[a.lounge ? "yes" : "no"]} onToggle={(v) => set("lounge", v === "yes")} /></div>
          <div><p className="mb-2 text-sm text-muted">Cashback or points?</p><Chips single options={[{ v: "cashback", l: "Cashback" }, { v: "points", l: "Points / miles" }, { v: "any", l: "No preference" }]} selected={[a.pref]} onToggle={(v) => set("pref", v as Answers["pref"])} /></div>
          <div><p className="mb-2 text-sm text-muted">Want to pay by UPI with your credit card?</p><Chips single options={[{ v: "no", l: "No" }, { v: "yes", l: "Yes (RuPay)" }]} selected={[a.upi ? "yes" : "no"]} onToggle={(v) => set("upi", v === "yes")} /></div>
        </div>
      ),
    },
  ];

  if (step >= steps.length) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Sparkles size={18} className="text-accent" /> Your top matches</h2>
          <button onClick={() => setStep(0)} className="inline-flex items-center gap-1 text-sm text-accent"><ArrowLeft size={14} /> Change answers</button>
        </div>
        {results.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-line p-8 text-muted">
            No card in our verified dataset fits all your filters. Try a higher fee limit or drop the lounge/UPI requirement. With RuPay-on-UPI, very few cards have verified reward data yet.
          </div>
        ) : (
          <ol className="mt-6 space-y-4">
            {results.map(({ card, r }, i) => {
              const strong = r.categories.filter((c) => c.modelled && c.spend > 0).sort((x, y) => (y.rate ?? 0) - (x.rate ?? 0)).slice(0, 2);
              return (
                <li key={card.slug} className="grid gap-5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-[140px_1fr]">
                  <div><span className="num text-xs text-muted">#{i + 1}</span><CardArt card={card} className="mt-1" /></div>
                  <div>
                    <Link href={`/cards/${card.slug}`} className="text-lg font-medium hover:text-accent">{card.name}</Link>
                    <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      <div><dt className="text-xs text-muted">Expected value</dt><dd className="num font-semibold">{inr(r.net)}/yr</dd></div>
                      <div><dt className="text-xs text-muted">Annual fee</dt><dd>{feeLabel(card)}{r.feeWaived && " (waived)"}</dd></div>
                      <div><dt className="text-xs text-muted">Effective rate</dt><dd className="num">{r.effectiveRate.toFixed(2)}%</dd></div>
                      <div><dt className="text-xs text-muted">Min. income</dt><dd>{card.eligibility.minIncomeAnnual ? inr(card.eligibility.minIncomeAnnual, { compact: true }) : "Not published"}</dd></div>
                    </dl>
                    <p className="mt-3 text-sm"><span className="text-good">Why it matches:</span> {strong.map((s) => `${s.rate}% on ${SPEND_CATEGORIES.find((x) => x.key === s.category)?.label.toLowerCase()}`).join(", ")}{r.milestonesHit.length > 0 && `; you'd unlock ${r.milestonesHit.length} milestone${r.milestonesHit.length > 1 ? "s" : ""}`}.</p>
                    <p className="mt-1 text-sm"><span className="text-bad">Limitations:</span> {[r.capsHit.length ? `caps reached (${r.capsHit[0]})` : null, card.drawbacks[0], r.coverage < 1 ? `${Math.round((1 - r.coverage) * 100)}% of your spend has no verified rate` : null].filter(Boolean).join("; ")}.</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <details className="mt-6 text-sm text-muted">
          <summary className="cursor-pointer">How we turned your answers into a spend profile</summary>
          <ul className="mt-2 grid gap-1 sm:grid-cols-3">{SPEND_CATEGORIES.filter((s) => profile[s.key]).map((s) => <li key={s.key}>{s.label}: {inr(profile[s.key]!)}/mo</li>)}</ul>
          <p className="mt-2">65% of your spend is split across the areas you picked, the rest between groceries and in-store. Approval is decided by the bank; we never ask for PAN, card numbers or OTPs.</p>
        </details>
      </div>
    );
  }

  const s = steps[step];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex gap-1.5" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((_, i) => <span key={i} className={clsx("h-1 flex-1 rounded-full", i <= step ? "bg-accent" : "bg-line")} />)}
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">{s.t}</h2>
      <div className="mt-6 rounded-xl border border-line bg-surface p-6">{s.body}</div>
      <div className="mt-6 flex justify-between">
        <button disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 rounded-lg px-4 py-2.5 text-sm text-muted disabled:opacity-30"><ArrowLeft size={15} /> Back</button>
        <button onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-bg">{step === steps.length - 1 ? "Show my matches" : "Next"} <ArrowRight size={15} /></button>
      </div>
    </div>
  );
}

function Chips({ options, selected, onToggle, single }: { options: { v: string; l: string }[]; selected: string[]; onToggle: (v: string) => void; single?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role={single ? "radiogroup" : "group"}>
      {options.map((o) => {
        const on = selected.includes(o.v);
        return (
          <button key={o.v} type="button" role={single ? "radio" : "checkbox"} aria-checked={on} onClick={() => onToggle(o.v)} className={clsx("inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition", on ? "border-accent bg-accent-soft text-ink" : "border-line hover:border-muted")}>
            {on && <Check size={14} className="text-accent" />} {o.l}
          </button>
        );
      })}
    </div>
  );
}
