"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import type { CreditCard, SpendCategory } from "@/lib/types";
import { calculate } from "@/lib/rewards";
import { emptyProfile, inr, PROFILES, SPEND_CATEGORIES, totalSpend } from "@/lib/spend";
import { ValueChart } from "./ValueChart";
import { Badge } from "./ui";

export function RewardCalculator({ cards }: { cards: CreditCard[] }) {
  const [spend, setSpend] = useState<Record<SpendCategory, number>>({ ...emptyProfile(), ...PROFILES.general.spend });
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const results = useMemo(
    () => cards.map((card) => ({ card, r: calculate(card, spend) })).sort((a, b) => (b.r.rankable ? b.r.net : -1e9) - (a.r.rankable ? a.r.net : -1e9)),
    [cards, spend],
  );
  const ranked = results.filter((x) => x.r.rankable);
  const unranked = results.filter((x) => !x.r.rankable);
  const total = totalSpend(spend);
  const best = ranked[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="flex flex-wrap gap-1.5">
          {(["starter", "general", "online", "travel", "high"] as const).map((k) => (
            <button key={k} onClick={() => setSpend({ ...emptyProfile(), ...PROFILES[k].spend })} className="rounded-full border border-line px-2.5 py-1 text-xs hover:border-muted">
              {PROFILES[k].label.split(" — ")[0]}
            </button>
          ))}
          <button onClick={() => setSpend(emptyProfile())} className="rounded-full px-2.5 py-1 text-xs text-muted">Reset</button>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="mb-3 text-sm font-medium">Your monthly spends (₹)</p>
          <div className="space-y-2.5">
            {SPEND_CATEGORIES.map(({ key, label, hint }) => (
              <label key={key} className="grid grid-cols-[1fr_110px] items-center gap-3">
                <span className="text-sm">
                  {label}
                  <span className="block text-[11px] text-muted">{hint}</span>
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={500}
                  value={spend[key] || ""}
                  placeholder="0"
                  onChange={(e) => setSpend({ ...spend, [key]: Math.max(0, Math.min(10_000_000, Number(e.target.value) || 0)) })}
                  className="num w-full rounded-md border border-line bg-bg px-2 py-1.5 text-right text-sm outline-none focus:border-accent"
                  aria-label={`${label} monthly spend`}
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-3 text-sm">
            <span className="text-muted">Total</span>
            <span className="num font-semibold">{inr(total)}/month</span>
          </div>
        </div>
        <p className="flex gap-2 text-xs text-muted"><Info size={14} className="mt-0.5 shrink-0" /> Nothing you type here leaves your browser.</p>
      </aside>

      <div>
        {best && total > 0 ? (
          <div className="rounded-xl border border-accent/40 bg-accent-soft p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-accent">Best for your spending</p>
            <p className="mt-1 text-xl font-semibold"><Link href={`/cards/${best.card.slug}`} className="hover:underline">{best.card.name}</Link></p>
            <p className="num mt-1 text-sm text-muted">
              ≈ {inr(best.r.net)} a year net · {inr(best.r.monthlyReward)}/month in rewards · {best.r.effectiveRate.toFixed(2)}% effective
            </p>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-line p-6 text-muted">Enter some monthly spends to see results.</p>
        )}

        {ranked.length > 0 && total > 0 && (
          <div className="mt-6 rounded-xl border border-line bg-surface p-5">
            <p className="text-sm font-medium">Net annual value — top {Math.min(8, ranked.length)}</p>
            <ValueChart rows={ranked.slice(0, 8).map(({ card, r }) => ({ name: card.name.replace(/ Credit Card| Bank|\(.*?\)/g, "").slice(0, 26), rewards: r.annualReward, fees: r.feeCost ?? 0, net: Math.round(r.net) }))} height={Math.min(8, ranked.length) * 40 + 40} />
          </div>
        )}

        <div className="mt-6 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Card</th>
                <th className="px-4 py-3 text-right">Rewards / yr</th>
                <th className="px-4 py-3 text-right">Milestones</th>
                <th className="px-4 py-3 text-right">Fee + forex</th>
                <th className="px-4 py-3 text-right">Net / yr</th>
                <th className="px-4 py-3 text-right">Effective</th>
                <th className="px-2 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(showAll ? results : ranked).map(({ card, r }, i) => (
                <Fragment key={card.slug}>
                  <tr className={!r.rankable ? "opacity-60" : ""}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {r.rankable && <span className="num w-5 text-xs text-muted">{i + 1}</span>}
                        <Link href={`/cards/${card.slug}`} className="font-medium hover:text-accent">{card.name}</Link>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1 pl-7">
                        {r.capsHit.length > 0 && <Badge tone="warn">{r.capsHit.length} cap{r.capsHit.length > 1 ? "s" : ""} hit</Badge>}
                        {r.feeWaived && <Badge tone="good">Fee waived</Badge>}
                        {r.usesReportedData && <Badge tone="warn">Uses reported data</Badge>}
                        {r.usesEstimate && <Badge>Point value estimated</Badge>}
                        {!r.rankable && <Badge>Not ranked: {Math.round(r.coverage * 100)}% coverage</Badge>}
                      </div>
                    </td>
                    <td className="num px-4 py-3 text-right">{inr(r.annualReward)}</td>
                    <td className="num px-4 py-3 text-right">{r.milestoneValue ? inr(r.milestoneValue) : "—"}</td>
                    <td className="num whitespace-nowrap px-4 py-3 text-right text-bad">{r.feeCost === null ? "?" : (r.feeCost ?? 0) + (r.forexCost ?? 0) === 0 ? <span className="text-muted">₹0</span> : `−${inr((r.feeCost ?? 0) + (r.forexCost ?? 0))}`}{r.forexCost === null && " *"}</td>
                    <td className="num px-4 py-3 text-right font-semibold">{inr(r.net)}</td>
                    <td className="num px-4 py-3 text-right">{r.effectiveRate.toFixed(2)}%</td>
                    <td className="px-2"><button onClick={() => setOpen(open === card.slug ? null : card.slug)} aria-label="Show breakdown" className="rounded p-1 text-muted hover:text-ink"><ChevronDown size={16} className={open === card.slug ? "rotate-180" : ""} /></button></td>
                  </tr>
                  {open === card.slug && (
                    <tr className="bg-surface-2">
                      <td colSpan={7} className="px-4 py-4">
                        <table className="w-full text-xs">
                          <thead className="text-muted"><tr><th className="py-1 text-left">Category</th><th className="text-right">Spend/mo</th><th className="text-right">Rate</th><th className="text-right">Reward/mo</th><th className="pl-4 text-left">Notes</th></tr></thead>
                          <tbody>
                            {r.categories.map((c) => (
                              <tr key={c.category} className="border-t border-line">
                                <td className="py-1.5">{SPEND_CATEGORIES.find((s) => s.key === c.category)?.label}</td>
                                <td className="num text-right">{inr(c.spend)}</td>
                                <td className="num text-right">{c.rate === null ? "n/v" : `${c.rate}%`}</td>
                                <td className="num text-right">{inr(c.reward)}{c.capped && " (capped)"}</td>
                                <td className="pl-4 text-muted">{c.modelled ? c.note ?? c.label ?? "" : "Not verified — counted as ₹0"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {r.capsHit.length > 0 && <p className="mt-3 text-xs text-warn">Caps reached: {r.capsHit.join(" · ")}</p>}
                        {r.milestonesHit.length > 0 && <p className="mt-1 text-xs text-good">Milestones: {r.milestonesHit.join(" · ")}</p>}
                        {r.forexCost === null && <p className="mt-1 text-xs text-muted">* Forex markup not verified — not deducted.</p>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {unranked.length > 0 && (
          <button onClick={() => setShowAll(!showAll)} className="mt-3 text-sm text-accent">
            {showAll ? "Hide" : "Show"} {unranked.length} cards without enough verified data for this spend
          </button>
        )}

        <div className="mt-8 rounded-xl border border-line p-5 text-sm text-muted">
          <p className="font-medium text-ink">Assumptions & exclusions</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Rates are value back as % of spend, using each card&apos;s stated point value (shown on its profile). Points cards are only worth this if you redeem that way.</li>
            <li>Monthly caps are applied per category group; quarterly caps are converted to a monthly figure.</li>
            <li>Fees include 18% GST and are removed if your annual spend meets the waiver. First-year fees and welcome offers are ignored.</li>
            <li>Forex cost = international spend × markup × 1.18. Unknown markups are not deducted (marked *).</li>
            <li>Categories without a verified rate count as ₹0. A card is ranked only when at least 75% of your spend has verified rates.</li>
            <li>Co-brand assumptions (e.g. Swiggy for food delivery, BPCL for fuel, Airtel Thanks for bills) are stated in each breakdown.</li>
            <li>This is an estimate, not guaranteed savings. Check the bank&apos;s current terms before applying.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
