"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui";
import { SortSelect } from "@/components/SortSelect";
import { inr } from "@/lib/spend";

export interface RankRow {
  slug: string;
  name: string;
  bank: string;
  net: number;
  rate: number;
  fee: number | null;
  score: number;
  parts: Record<string, number>;
  reported: boolean;
  community?: "Winner" | "Runner-up";
}

const SORTS = {
  score: { label: "Best score", fn: (a: RankRow, b: RankRow) => b.score - a.score },
  community: { label: "Community picks first", fn: (a: RankRow, b: RankRow) => rank(a) - rank(b) || b.score - a.score },
  az: { label: "Card name (A–Z)", fn: (a: RankRow, b: RankRow) => a.name.localeCompare(b.name) },
  za: { label: "Card name (Z–A)", fn: (a: RankRow, b: RankRow) => b.name.localeCompare(a.name) },
  bank: { label: "Bank (A–Z)", fn: (a: RankRow, b: RankRow) => a.bank.localeCompare(b.bank) || a.name.localeCompare(b.name) },
  net: { label: "Net value (high → low)", fn: (a: RankRow, b: RankRow) => b.net - a.net },
  rate: { label: "Reward rate (high → low)", fn: (a: RankRow, b: RankRow) => b.rate - a.rate },
  fee: { label: "Annual fee (low → high)", fn: (a: RankRow, b: RankRow) => (a.fee ?? 1e9) - (b.fee ?? 1e9) || b.score - a.score },
} as const;
const rank = (r: RankRow) => (r.community === "Winner" ? 0 : r.community === "Runner-up" ? 1 : 2);

export function RankingTable({ rows, weightLabels }: { rows: RankRow[]; weightLabels: Record<string, string> }) {
  const [sort, setSort] = useState<keyof typeof SORTS>("score");
  const sorted = useMemo(() => [...rows].sort(SORTS[sort].fn), [rows, sort]);
  const scoreOrder = useMemo(() => new Map([...rows].sort(SORTS.score.fn).map((r, i) => [r.slug, i + 1])), [rows]);
  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{rows.length} cards ranked</p>
        <SortSelect value={sort} onChange={(v) => setSort(v as keyof typeof SORTS)} options={Object.entries(SORTS).map(([k, v]) => [k, v.label])} />
      </div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Card</th>
              <th className="px-4 py-3 text-right">Net/yr</th>
              <th className="px-3 py-3 text-right">Rate</th>
              <th className="px-3 py-3 text-right">Fee</th>
              {Object.values(weightLabels).map((l) => <th key={l} className="px-3 py-3 text-right">{l.split(" ")[0]}</th>)}
              <th className="px-4 py-3 text-right">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sorted.map((s) => (
              <tr key={s.slug}>
                <td className="num px-4 py-3 text-muted">#{scoreOrder.get(s.slug)}</td>
                <td className="px-4 py-3">
                  <Link href={`/cards/${s.slug}`} className="hover:text-accent">{s.name}</Link>
                  <span className="block text-xs text-muted">{s.bank}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {s.community && <Badge tone="accent"><Users size={11} /> Community {s.community.toLowerCase()}</Badge>}
                    {s.reported && <Badge tone="warn">reported data</Badge>}
                  </span>
                </td>
                <td className="num px-4 py-3 text-right">{inr(s.net)}</td>
                <td className="num px-3 py-3 text-right text-muted">{s.rate.toFixed(2)}%</td>
                <td className="num px-3 py-3 text-right text-muted">{s.fee === null ? "—" : s.fee === 0 ? "Free" : inr(s.fee)}</td>
                {Object.keys(weightLabels).map((k) => <td key={k} className="num px-3 py-3 text-right text-muted">{(s.parts[k] ?? 0).toFixed(0)}</td>)}
                <td className="num px-4 py-3 text-right font-semibold">{s.score.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">Rank is always the score rank, whatever order you sort by.</p>
    </>
  );
}
