import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDownRight, ArrowUpRight, Clock, ExternalLink, Minus, Radio } from "lucide-react";
import { getCards, getLiveFeedUpdates, getSyncMeta } from "@/lib/data";
import { allChanges } from "@/lib/changes";
import { Badge, Container, PageHeader, Panel, VerificationBadge } from "@/components/ui";
import { fmtDate } from "@/lib/site";

export const metadata: Metadata = {
  title: "Credit card devaluation radar — every change, dated and sourced",
  description: "Which Indian credit cards lost benefits, changed fees or became less valuable — with before/after, effective date and source.",
  alternates: { canonical: "/changes" },
};

export default async function ChangesPage() {
  const cards = await getCards();
  const liveUpdates = getLiveFeedUpdates();
  const syncMeta = getSyncMeta();
  const items = allChanges(cards);
  const upcoming = items.filter((c) => c.upcoming);
  const past = items.filter((c) => !c.upcoming);
  const neg = past.filter((c) => c.impact === "negative" && c.date.startsWith("2026"));
  const byCard = Object.entries(neg.reduce<Record<string, number>>((a, c) => ({ ...a, [c.card.slug]: (a[c.card.slug] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHeader eyebrow="Devaluation radar" title="What changed on Indian credit cards">
        Every recorded change with the previous condition, the new one, its effective date and a source. “Reported” means a publication reported it and we haven&apos;t yet found the bank&apos;s own document.
      </PageHeader>
      <Container className="py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          <Panel className="p-5"><p className="text-xs uppercase tracking-wide text-muted">Devaluations in 2026</p><p className="num mt-1 text-3xl font-semibold text-bad">{neg.length}</p><p className="mt-1 text-xs text-muted">across {byCard.length} tracked cards</p></Panel>
          <Panel className="p-5"><p className="text-xs uppercase tracking-wide text-muted">Improvements</p><p className="num mt-1 text-3xl font-semibold text-good">{past.filter((c) => c.impact === "positive").length}</p><p className="mt-1 text-xs text-muted">all years</p></Panel>
          <Panel className="p-5"><p className="text-xs uppercase tracking-wide text-muted">Announced, not yet live</p><p className="num mt-1 text-3xl font-semibold text-warn">{upcoming.length}</p></Panel>
        </div>

        {upcoming.length > 0 && (
          <section className="mt-10">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Clock size={18} className="text-warn" /> Coming up</h2>
            <ul className="mt-4 space-y-3">{upcoming.map((c, i) => <ChangeRow key={i} c={c} />)}</ul>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Most-cut cards in 2026</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {byCard.map(([slug, n]) => {
              const card = cards.find((c) => c.slug === slug)!;
              return <Link key={slug} href={`/cards/${slug}#changes`} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-muted">{card.name} <span className="num text-bad">−{n}</span></Link>;
            })}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Full changelog</h2>
          <ul className="mt-4 space-y-3">{past.map((c, i) => <ChangeRow key={i} c={c} />)}</ul>
        </section>

        {liveUpdates.length > 0 && (
          <section className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Radio size={18} className="text-accent" /> Latest reported industry updates
              </h2>
              <span className="text-xs text-muted">Auto-synced {syncMeta.dataDate} · Tier 3 reported feeds</span>
            </div>
            <ul className="mt-4 space-y-3">
              {liveUpdates.slice(0, 12).map((u) => {
                const Icon = u.impact === "negative" ? ArrowDownRight : u.impact === "positive" ? ArrowUpRight : Minus;
                const matchedCard = u.cardSlug ? cards.find((c) => c.slug === u.cardSlug) : undefined;
                return (
                  <li key={u.id} className="rounded-xl border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex gap-3">
                        <Icon size={18} className={`mt-0.5 shrink-0 ${u.impact === "negative" ? "text-bad" : u.impact === "positive" ? "text-good" : "text-muted"}`} />
                        <div>
                          <p className="font-medium">{u.title}</p>
                          {matchedCard && (
                            <Link href={`/cards/${matchedCard.slug}`} className="text-sm text-muted hover:text-accent">
                              {matchedCard.name}
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge>{fmtDate(u.published)}</Badge>
                        <VerificationBadge v="reported" />
                      </div>
                    </div>
                    {u.summary && u.summary !== u.title && (
                      <p className="mt-2 pl-8 text-sm text-muted">{u.summary}</p>
                    )}
                    <a href={u.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 pl-8 text-xs text-accent">
                      {u.sourceTitle} <ExternalLink size={11} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}

function ChangeRow({ c }: { c: ReturnType<typeof allChanges>[number] }) {
  const Icon = c.impact === "negative" ? ArrowDownRight : c.impact === "positive" ? ArrowUpRight : Minus;
  return (
    <li className="rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex gap-3">
          <Icon size={18} className={`mt-0.5 shrink-0 ${c.impact === "negative" ? "text-bad" : c.impact === "positive" ? "text-good" : "text-muted"}`} />
          <div>
            <p className="font-medium">{c.title}</p>
            <Link href={`/cards/${c.card.slug}`} className="text-sm text-muted hover:text-accent">{c.card.name}</Link>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{fmtDate(c.date)}</Badge>
          <VerificationBadge v={c.verification} />
        </div>
      </div>
      <div className="mt-3 grid gap-2 pl-8 text-sm sm:grid-cols-2">
        {c.previous && <p className="text-muted"><span className="text-xs uppercase tracking-wide">Before</span><br />{c.previous}</p>}
        <p><span className="text-xs uppercase tracking-wide text-muted">After</span><br />{c.current}</p>
      </div>
      {c.sourceUrl && <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 pl-8 text-xs text-accent">{c.sourceTitle} <ExternalLink size={11} /></a>}
    </li>
  );
}
