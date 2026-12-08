"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Bank, CreditCard } from "@/lib/types";
import { CardTile } from "./CardTile";
import { calculate, headlineRates } from "@/lib/rewards";
import { PROFILES } from "@/lib/spend";
import { Scale, X } from "lucide-react";

const CATEGORY_OPTIONS = ["cashback", "rewards", "travel", "shopping", "fuel", "lifetime-free", "premium", "super-premium", "co-branded", "entry-level", "lounge", "forex", "dining", "utility", "upi"];

const select = "rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent";

export function CardsExplorer({ cards, banks }: { cards: CreditCard[]; banks: Bank[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const get = (k: string) => params.get(k) ?? "";
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.replace(`${pathname}?${p.toString()}`, { scroll: false });
  };

  const net = useMemo(() => Object.fromEntries(cards.map((c) => [c.slug, calculate(c, PROFILES.general.spend)])), [cards]);

  const filtered = useMemo(() => {
    const q = get("q").toLowerCase();
    const bank = get("bank"), network = get("network"), cat = get("category"), fee = get("fee"), tier = get("tier");
    const lounge = get("lounge") === "1", lowForex = get("forex") === "low", upi = get("upi") === "1";
    const annual = (c: CreditCard) => (c.fees.lifetimeFree ? 0 : c.fees.annual);
    let list = cards.filter((c) => {
      if (q && !`${c.name} ${c.bankSlug} ${banks.find((b) => b.slug === c.bankSlug)?.name} ${c.categories.join(" ")} ${c.summary}`.toLowerCase().includes(q)) return false;
      if (bank && c.bankSlug !== bank) return false;
      if (network && !c.networks.includes(network as never)) return false;
      if (cat && !c.categories.includes(cat as never)) return false;
      if (tier && c.tier !== tier) return false;
      if (fee) {
        const a = annual(c);
        if (fee === "free" && !c.fees.lifetimeFree) return false;
        if (fee !== "free" && (a === null || a > Number(fee))) return false;
      }
      if (lounge && !(c.lounge.domesticPerYear && c.lounge.domesticPerYear !== 0)) return false;
      if (lowForex && !(c.fees.forexMarkup !== null && c.fees.forexMarkup <= 2)) return false;
      if (upi && !c.networks.includes("RuPay")) return false;
      return true;
    });
    const sort = get("sort") || "value";
    const by: Record<string, (a: CreditCard, b: CreditCard) => number> = {
      value: (a, b) => (net[b.slug].rankable ? net[b.slug].net : -1e9) - (net[a.slug].rankable ? net[a.slug].net : -1e9),
      fee: (a, b) => (annual(a) ?? 1e9) - (annual(b) ?? 1e9),
      rate: (a, b) => (headlineRates(b).max ?? -1) - (headlineRates(a).max ?? -1),
      recent: (a, b) => (b.changes[0]?.date ?? "").localeCompare(a.changes[0]?.date ?? ""),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    list = [...list].sort(by[sort] ?? by.value);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, cards, net]);

  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (slug: string) =>
    setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : p.length >= 4 ? p : [...p, slug]));

  const active = ["q", "bank", "network", "category", "fee", "tier", "lounge", "forex", "upi"].filter((k) => params.get(k));

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-4" aria-label="Filters">
        <input defaultValue={get("q")} onChange={(e) => set("q", e.target.value)} placeholder="Search cards…" className={`${select} w-full`} aria-label="Search" />
        <Field label="Bank">
          <select value={get("bank")} onChange={(e) => set("bank", e.target.value)} className={`${select} w-full`}>
            <option value="">All banks</option>
            {[...banks].sort((a, b) => a.name.localeCompare(b.name)).filter((b) => cards.some((c) => c.bankSlug === b.slug)).map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Category">
          <select value={get("category")} onChange={(e) => set("category", e.target.value)} className={`${select} w-full`}>
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c.replace("-", " ")}</option>)}
          </select>
        </Field>
        <Field label="Annual fee">
          <select value={get("fee")} onChange={(e) => set("fee", e.target.value)} className={`${select} w-full`}>
            <option value="">Any fee</option>
            <option value="free">Lifetime free</option>
            <option value="500">Up to ₹500</option>
            <option value="1000">Up to ₹1,000</option>
            <option value="5000">Up to ₹5,000</option>
          </select>
        </Field>
        <Field label="Network">
          <select value={get("network")} onChange={(e) => set("network", e.target.value)} className={`${select} w-full`}>
            <option value="">Any network</option>
            {["Visa", "Mastercard", "RuPay", "Amex", "Diners Club"].map((n) => <option key={n}>{n}</option>)}
          </select>
        </Field>
        <Field label="Tier">
          <select value={get("tier")} onChange={(e) => set("tier", e.target.value)} className={`${select} w-full`}>
            <option value="">Any tier</option>
            {["entry", "mid", "premium", "super-premium"].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Field>
        <div className="space-y-2 text-sm">
          <Check label="Has domestic lounge access" checked={get("lounge") === "1"} onChange={(v) => set("lounge", v ? "1" : "")} />
          <Check label="Forex markup ≤ 2% (verified)" checked={get("forex") === "low"} onChange={(v) => set("forex", v ? "low" : "")} />
          <Check label="UPI-ready (RuPay)" checked={get("upi") === "1"} onChange={(v) => set("upi", v ? "1" : "")} />
        </div>
      </aside>
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">{filtered.length} of {cards.length} cards</p>
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort
            <select value={get("sort") || "value"} onChange={(e) => set("sort", e.target.value)} className={select}>
              <option value="value">Best net value (everyday profile)</option>
              <option value="fee">Lowest annual fee</option>
              <option value="rate">Highest headline rate</option>
              <option value="recent">Recently changed</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
        {active.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {active.map((k) => (
              <button key={k} onClick={() => set(k, "")} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs hover:border-muted">
                {k}: {params.get(k)} <X size={12} />
              </button>
            ))}
            <button onClick={() => router.replace(pathname)} className="text-xs text-accent">Clear all</button>
          </div>
        )}
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-10 text-center text-muted">No cards match these filters.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c) => {
              const on = picked.includes(c.slug);
              const full = picked.length >= 4 && !on;
              return (
                <div key={c.slug} className={`relative rounded-xl ${on ? "ring-2 ring-accent" : ""}`}>
                  <CardTile card={c} />
                  <label
                    className={`absolute right-3 top-3 z-10 flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-xs shadow-sm backdrop-blur ${on ? "border-accent bg-accent text-bg" : "border-line bg-surface/90"} ${full ? "cursor-not-allowed opacity-50" : ""}`}
                    title={full ? "You can compare up to 4 cards" : "Add to compare"}
                  >
                    <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(c.slug)} className="h-3.5 w-3.5 accent-[var(--accent)]" aria-label={`Compare ${c.name}`} />
                    Compare
                  </label>
                </div>
              );
            })}
          </div>
        )}
        {picked.length > 0 && (
          <div className="sticky bottom-4 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/95 p-3 shadow-lg backdrop-blur">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">{picked.length}/4 selected:</span>
              {picked.map((s) => (
                <button key={s} onClick={() => toggle(s)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs hover:border-muted">
                  {cards.find((c) => c.slug === s)?.name} <X size={12} />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setPicked([])} className="text-sm text-muted hover:text-ink">Clear</button>
              {picked.length >= 2 ? (
                <Link href={`/compare?cards=${picked.join(",")}`} className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg"><Scale size={15} /> Compare {picked.length} cards</Link>
              ) : (
                <span className="text-sm text-muted">Pick at least 2</span>
              )}
            </div>
          </div>
        )}
        <p className="mt-6 text-xs text-muted">“Best net value” uses the Everyday ₹40,000/month profile on the methodology page. Cards with too little verified reward data sort last.</p>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
      {children}
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
      {label}
    </label>
  );
}
