"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { SortSelect } from "@/components/SortSelect";
import { inr } from "@/lib/spend";

export interface BestTile {
  slug: string;
  title: string;
  blurb: string;
  order: number;
  winner?: { name: string; net: number; image?: string; slug: string };
  runnerUp?: string;
  community?: string;
}

const SORTS: Record<string, { label: string; fn: (a: BestTile, b: BestTile) => number }> = {
  default: { label: "Featured", fn: (a, b) => a.order - b.order },
  az: { label: "Category (A–Z)", fn: (a, b) => a.title.localeCompare(b.title) },
  za: { label: "Category (Z–A)", fn: (a, b) => b.title.localeCompare(a.title) },
  value: { label: "Winner's net value (high → low)", fn: (a, b) => (b.winner?.net ?? -1e9) - (a.winner?.net ?? -1e9) },
  community: { label: "Has a community pick", fn: (a, b) => Number(!!b.community) - Number(!!a.community) || a.order - b.order },
};

export function BestGrid({ tiles }: { tiles: BestTile[] }) {
  const [sort, setSort] = useState("default");
  const sorted = useMemo(() => [...tiles].sort(SORTS[sort].fn), [tiles, sort]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Data-driven rankings</h2>
        <SortSelect value={sort} onChange={setSort} options={Object.entries(SORTS).map(([k, v]) => [k, v.label])} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((t) => (
          <Link key={t.slug} href={`/best/${t.slug}`} className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition hover:border-muted">
            <p className="font-medium group-hover:text-accent">{t.title}</p>
            <p className="mt-1 text-xs text-muted">{t.blurb}</p>
            <div className="mt-5 flex-1">
              {t.winner ? (
                <div className="flex items-center gap-3">
                  {t.winner.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.winner.image} alt="" loading="lazy" className="h-12 w-[76px] shrink-0 rounded-md object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="h-12 w-[76px] shrink-0 rounded-md bg-gradient-to-br from-surface-2 to-line" />
                  )}
                  <div>
                    <p className="text-xs text-muted">Winner</p>
                    <p className="text-sm font-medium leading-snug">{t.winner.name}</p>
                    <p className="num mt-0.5 text-xs text-muted">{inr(t.winner.net)}/yr net</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm italic text-muted">Not enough verified data to rank yet.</p>
              )}
              {t.runnerUp && <p className="mt-3 text-xs text-muted">Runner-up: {t.runnerUp}</p>}
              {t.community && <p className="mt-1 text-xs text-accent">Community pick: {t.community}</p>}
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-accent">Full ranking <ArrowRight size={14} /></span>
          </Link>
        ))}
      </div>
    </>
  );
}
