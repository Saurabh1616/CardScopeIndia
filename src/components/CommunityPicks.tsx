import Link from "next/link";
import { Trophy, Users } from "lucide-react";
import type { CreditCard } from "@/lib/types";
import { COMMUNITY_PICKS, COMMUNITY_SOURCE } from "@/data/community";

function Chip({ slug, label, cards, role }: { slug: string; label: string; cards: Map<string, CreditCard>; role: string }) {
  const c = cards.get(slug);
  const inner = (
    <span className="flex items-center gap-2">
      {c?.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-7 w-11 shrink-0 rounded object-cover" />
      ) : (
        <span className="h-7 w-11 shrink-0 rounded bg-gradient-to-br from-surface-2 to-line" />
      )}
      <span className="min-w-0">
        <span className="block text-[10px] uppercase tracking-wide text-muted">{role}</span>
        <span className="block truncate text-sm font-medium">{label}</span>
      </span>
    </span>
  );
  return c ? <Link href={`/cards/${slug}`} className="block rounded-lg p-1 hover:bg-surface-2">{inner}</Link> : <span className="block p-1">{inner}</span>;
}

export function CommunityPicks({ cards }: { cards: CreditCard[] }) {
  const map = new Map(cards.map((c) => [c.slug, c]));
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Users size={18} className="text-accent" /> Community picks 2026</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">What cardholders voted for in the r/IndianCreditCards 2026 Credit Card Series. These are opinions, shown next to — not mixed into — our calculated rankings.</p>
        </div>
        <a href={COMMUNITY_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted underline hover:text-accent">Source: r/IndianCreditCards</a>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {COMMUNITY_PICKS.map((p) => (
          <div key={p.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-sm font-medium"><Trophy size={14} className="text-warn" /> Best {p.title.toLowerCase()}</p>
              {p.best && <Link href={`/best/${p.best}`} className="text-xs text-accent hover:underline">Our ranking →</Link>}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {p.winners.map((w) => <Chip key={w.slug} {...w} cards={map} role={p.winners.length > 1 ? "Joint winner" : "Winner"} />)}
              {p.runnersUp.map((w) => <Chip key={w.slug} {...w} cards={map} role="Runner-up" />)}
            </div>
            {p.note && <p className="mt-2 text-xs text-muted">{p.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
