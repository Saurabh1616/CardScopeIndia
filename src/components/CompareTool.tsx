"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, Plus, X } from "lucide-react";
import type { CreditCard, SpendCategory } from "@/lib/types";
import { calculate } from "@/lib/rewards";
import { inr, PROFILES, SPEND_CATEGORIES } from "@/lib/spend";
import { CardArt } from "./CardArt";
import { ValueChart } from "./ValueChart";
import { feeLabel } from "./CardTile";
import { bankBySlug } from "@/data/banks";

type Better = "high" | "low" | null;
interface RowDef { label: string; value: (c: CreditCard) => number | null; show: (c: CreditCard) => React.ReactNode; better: Better }

const rateRow = (cat: SpendCategory, label: string): RowDef => ({
  label,
  value: (c) => c.rewards.rules[cat]?.rate ?? null,
  show: (c) => {
    const r = c.rewards.rules[cat];
    if (!r || r.rate === null) return <span className="text-muted italic">Not verified</span>;
    if (r.rate === 0) return <span className="text-bad">Excluded</span>;
    return <span>{r.rate}%{r.verification === "reported" && <span className="text-warn"> *</span>}</span>;
  },
  better: "high",
});

export function CompareTool({ cards }: { cards: CreditCard[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);
  const selected = (params.get("cards") ?? "").split(",").map((s) => cards.find((c) => c.slug === s)).filter((c): c is CreditCard => !!c).slice(0, 4);
  const profileKey = (params.get("profile") ?? "general") as keyof typeof PROFILES;
  const profile = PROFILES[profileKey] ?? PROFILES.general;

  const update = (slugs: string[], prof = profileKey) => {
    const p = new URLSearchParams();
    if (slugs.length) p.set("cards", slugs.join(","));
    if (prof !== "general") p.set("profile", prof);
    router.replace(`${pathname}?${p}`, { scroll: false });
  };
  const add = (slug: string) => slug && update([...selected.map((c) => c.slug), slug]);
  const remove = (slug: string) => update(selected.filter((c) => c.slug !== slug).map((c) => c.slug));

  const calcs = useMemo(() => Object.fromEntries(selected.map((c) => [c.slug, calculate(c, profile.spend)])), [selected, profile]);

  const rows: (RowDef | { section: string })[] = [
    { section: "Fees" },
    { label: "Joining fee", value: (c) => c.fees.joining, show: (c) => (c.fees.joining === null ? <i className="text-muted">Not verified</i> : c.fees.joining === 0 ? "Nil" : inr(c.fees.joining)), better: "low" },
    { label: "Annual fee", value: (c) => (c.fees.lifetimeFree ? 0 : c.fees.annual), show: (c) => feeLabel(c), better: "low" },
    { label: "Fee waiver", value: () => null, show: (c) => (c.fees.lifetimeFree ? "Not needed" : c.fees.waiverSpend ? `${inr(c.fees.waiverSpend, { compact: true })}/yr` : <i className="text-muted">None / not verified</i>), better: null },
    { label: "Forex markup", value: (c) => c.fees.forexMarkup, show: (c) => (c.fees.forexMarkup === null ? <i className="text-muted">Not verified</i> : `${c.fees.forexMarkup}%`), better: "low" },
    { section: "Rewards (value back)" },
    rateRow("amazon", "Amazon"),
    rateRow("flipkart", "Flipkart"),
    rateRow("foodDelivery", "Food delivery"),
    rateRow("onlineShopping", "Other online"),
    rateRow("grocery", "Grocery"),
    rateRow("dining", "Dining"),
    rateRow("travel", "Travel"),
    rateRow("fuel", "Fuel"),
    rateRow("utilities", "Utilities"),
    rateRow("upi", "UPI"),
    { label: "Reward value used", value: () => null, show: (c) => (c.rewards.pointValue === null ? <i className="text-muted">Not verified</i> : `₹${c.rewards.pointValue} / ${c.rewards.currency === "Cashback" ? "₹1" : "point"}`), better: null },
    { section: "Benefits" },
    { label: "Domestic lounges", value: (c) => (c.lounge.domesticPerYear === "unlimited" ? 999 : c.lounge.domesticPerYear), show: (c) => (c.lounge.domesticPerYear === null ? <i className="text-muted">Not verified</i> : c.lounge.domesticPerYear === "unlimited" ? "Unlimited" : `${c.lounge.domesticPerYear}/yr`), better: "high" },
    { label: "Lounge conditions", value: () => null, show: (c) => <span className="text-xs text-muted">{c.lounge.condition ?? "—"}</span>, better: null },
    { label: "Welcome", value: () => null, show: (c) => <span className="text-xs">{c.welcome ?? "—"}</span>, better: null },
    { label: "Milestones", value: () => null, show: (c) => <span className="text-xs">{c.milestones.map((m) => m.label).join("; ") || "—"}</span>, better: null },
    { label: "Min. income", value: (c) => c.eligibility.minIncomeAnnual, show: (c) => (c.eligibility.minIncomeAnnual ? `${inr(c.eligibility.minIncomeAnnual, { compact: true })}/yr` : <i className="text-muted">Not verified</i>), better: "low" },
    { section: `Estimate — ${profile.label}` },
    { label: "Annual rewards", value: (c) => (calcs[c.slug]?.rankable ? calcs[c.slug].annualReward + calcs[c.slug].milestoneValue : null), show: (c) => inr(calcs[c.slug].annualReward + calcs[c.slug].milestoneValue), better: "high" },
    { label: "Fee cost (incl. GST)", value: (c) => calcs[c.slug]?.feeCost ?? null, show: (c) => (calcs[c.slug].feeCost === null ? <i className="text-muted">Unknown</i> : calcs[c.slug].feeWaived ? "Waived" : inr(calcs[c.slug].feeCost!)), better: "low" },
    { label: "Net annual value", value: (c) => (calcs[c.slug]?.rankable ? calcs[c.slug].net : null), show: (c) => <strong>{inr(calcs[c.slug].net)}</strong>, better: "high" },
    { label: "Effective rate", value: (c) => (calcs[c.slug]?.rankable ? calcs[c.slug].effectiveRate : null), show: (c) => `${calcs[c.slug].effectiveRate.toFixed(2)}%`, better: "high" },
    { label: "Data coverage", value: () => null, show: (c) => `${Math.round(calcs[c.slug].coverage * 100)}%`, better: null },
    { section: "Drawbacks" },
    { label: "Major drawbacks", value: () => null, show: (c) => <ul className="space-y-1 text-xs">{c.drawbacks.slice(0, 3).map((d) => <li key={d}>• {d}</li>)}</ul>, better: null },
  ];

  const bestIn = (r: RowDef) => {
    if (!r.better || selected.length < 2) return null;
    const vals = selected.map((c) => r.value(c)).filter((v): v is number => v !== null && v !== undefined);
    if (vals.length < 2) return null;
    return r.better === "high" ? Math.max(...vals) : Math.min(...vals);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  // Grouped by issuing bank (A–Z), cards A–Z within each bank.
  const bankName = (c: CreditCard) => bankBySlug(c.bankSlug)?.name ?? c.bankSlug;
  const available = cards.filter((c) => !selected.includes(c));
  const groups = Object.entries(
    available.reduce<Record<string, CreditCard[]>>((acc, c) => ((acc[bankName(c)] ??= []).push(c), acc), {}),
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bank, list]) => [bank, list.sort((x, y) => x.name.localeCompare(y.name))] as const);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {selected.length < 4 && (
          <label className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
            <Plus size={15} className="text-muted" />
            <select value="" onChange={(e) => add(e.target.value)} className="bg-transparent outline-none" aria-label="Add a card">
              <option value="">Add a card ({selected.length}/4)</option>
              {groups.map(([bank, list]) => (
                <optgroup key={bank} label={bank}>
                  {list.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2 text-sm text-muted">
          Spend profile
          <select value={profileKey} onChange={(e) => update(selected.map((c) => c.slug), e.target.value as keyof typeof PROFILES)} className="rounded-lg border border-line bg-surface px-3 py-2 text-ink">
            {Object.entries(PROFILES).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
          </select>
        </label>
        {selected.length > 0 && (
          <button onClick={copy} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm">
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Link copied" : "Copy share link"}
          </button>
        )}
      </div>

      {selected.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line p-10 text-center">
          <p className="text-muted">Pick 2–4 cards to compare side by side.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
            {[["sbi-cashback", "hdfc-millennia", "amazon-pay-icici"], ["axis-atlas", "hsbc-travelone", "hdfc-regalia-gold"], ["idfc-first-wealth", "scapia-federal"]].map((set) => (
              <button key={set.join()} onClick={() => update(set)} className="rounded-full border border-line px-3 py-1.5 hover:border-muted">
                {set.map((s) => cards.find((c) => c.slug === s)?.name.split(" ").slice(0, 3).join(" ")).join(" vs ")}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[720px] table-fixed text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="w-44 bg-surface-2 p-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Card</th>
                  {selected.map((c) => (
                    <th key={c.slug} className="p-3 text-left align-top font-normal">
                      <div className="flex items-start justify-between gap-2">
                        <CardArt card={c} size="sm" />
                        <button onClick={() => remove(c.slug)} aria-label={`Remove ${c.name}`} className="rounded p-1 text-muted hover:text-ink"><X size={14} /></button>
                      </div>
                      <Link href={`/cards/${c.slug}`} className="mt-2 block font-medium leading-snug hover:text-accent">{c.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) =>
                  "section" in r ? (
                    <tr key={i} className="bg-surface-2"><td colSpan={selected.length + 1} className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted">{r.section}</td></tr>
                  ) : (
                    <tr key={i} className="border-t border-line">
                      <td className="p-3 text-muted">{r.label}</td>
                      {selected.map((c) => {
                        const best = bestIn(r);
                        const v = r.value(c);
                        const isBest = best !== null && v === best;
                        return <td key={c.slug} className={`num p-3 align-top ${isBest ? "bg-accent-soft font-medium text-good" : ""}`}>{r.show(c)}</td>;
                      })}
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">Highlighted cells are the best value in that row. * = reported by publications, not confirmed in bank documents. Estimates assume eligible merchants and stated point values; they are not guaranteed.</p>

          {selected.length > 1 && (
            <div className="mt-8 rounded-xl border border-line bg-surface p-5">
              <p className="font-medium">Net annual value — {profile.label}</p>
              <p className="text-xs text-muted">Rewards + milestones − annual fee (incl. GST, after waivers) − forex cost.</p>
              <ValueChart rows={selected.map((c) => ({ name: c.name.replace(/ Credit Card| Bank/g, "").slice(0, 28), rewards: calcs[c.slug].annualReward, fees: calcs[c.slug].feeCost ?? 0, net: Math.round(calcs[c.slug].net) }))} height={60 + selected.length * 44} />
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-muted">Profile used</summary>
                <ul className="mt-2 grid gap-1 text-xs text-muted sm:grid-cols-3">
                  {SPEND_CATEGORIES.filter((s) => profile.spend[s.key]).map((s) => <li key={s.key}>{s.label}: {inr(profile.spend[s.key]!)}/mo</li>)}
                </ul>
              </details>
            </div>
          )}
        </>
      )}
    </div>
  );
}
