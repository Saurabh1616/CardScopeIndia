import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Check, Crown, Medal, PiggyBank, ShieldAlert, Sparkles, Users } from "lucide-react";
import { getCards } from "@/lib/data";
import { Container, PageHeader, Panel } from "@/components/ui";
import { CardArt } from "@/components/CardArt";
import { feeLabel } from "@/components/CardTile";
import { BEST_CATEGORIES, pickHighlights, rankCards, type ScoredCard } from "@/lib/scoring";
import { inr, PROFILES, SPEND_CATEGORIES } from "@/lib/spend";
import { SITE } from "@/lib/site";
import { RankingTable } from "@/components/RankingTable";
import { bankBySlug } from "@/data/banks";
import { COMMUNITY_PICKS, COMMUNITY_SOURCE, communityRoleFor } from "@/data/community";

export function generateStaticParams() {
  return BEST_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = BEST_CATEGORIES.find((c) => c.slug === slug);
  return cat ? { title: `${cat.title} in India`, description: cat.blurb, alternates: { canonical: `/best/${cat.slug}` } } : {};
}

const weightLabels = { netValue: "Net annual value", rewardRate: "Reward rate", feeAffordability: "Fee affordability", categoryBenefit: "Category benefit", eligibility: "Eligibility accessibility" };

function Pick({ icon: I, label, s, highlight }: { icon: typeof Crown; label: string; s?: ScoredCard; highlight?: boolean }) {
  if (!s) return null;
  return (
    <Panel className={`p-5 ${highlight ? "border-accent/50" : ""}`}>
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted"><I size={14} className={highlight ? "text-accent" : ""} /> {label}</p>
      <div className="mt-4 flex items-start gap-4">
        <CardArt card={s.card} size="sm" />
        <div className="min-w-0">
          <Link href={`/cards/${s.card.slug}`} className="font-medium leading-snug hover:text-accent">{s.card.name}</Link>
          <p className="num mt-1 text-sm text-muted">{inr(s.calc.net)}/yr net · {s.calc.effectiveRate.toFixed(2)}%</p>
          <p className="mt-1 text-xs text-muted">{feeLabel(s.card)}</p>
        </div>
      </div>
    </Panel>
  );
}

export default async function BestCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = BEST_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) notFound();
  const cards = await getCards();
  const { scored, excluded, weights, profile } = rankCards(cards, cat);
  const { winner, runnerUp, budget, premium } = pickHighlights(scored);
  const prof = PROFILES[cat.profile];
  const community = COMMUNITY_PICKS.find((p) => p.best === cat.slug);

  const why = winner
    ? [
        `Highest weighted score (${winner.score.toFixed(0)}/100) among ${scored.length} ranked cards`,
        `Estimated ${inr(winner.calc.net)} a year net on the ${prof.label.toLowerCase()} profile`,
        winner.calc.feeWaived ? "Annual fee is waived at this spend level" : winner.card.fees.lifetimeFree ? "No annual fee at all" : `Fee cost ${inr(winner.calc.feeCost ?? 0)} a year incl. GST`,
        winner.calc.capsHit.length ? `Note: hits ${winner.calc.capsHit.length} cap(s) on this profile — ${winner.calc.capsHit[0]}` : "No reward caps hit on this profile",
      ]
    : [];

  return (
    <>
      <PageHeader eyebrow="Best cards" title={`${cat.title} in India`}>
        {cat.blurb} Last evaluated {SITE.dataDate}.
        {cat.caveat && <span className="mt-2 block text-warn">{cat.caveat}</span>}
      </PageHeader>
      <Container className="py-10">
        {community && (
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-accent"><Users size={15} /> Community pick</span>
            <span>Winner: {community.winners.map((w) => <Link key={w.slug} href={`/cards/${w.slug}`} className="font-medium hover:text-accent">{w.label}</Link>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, " / ", x] : [x]), [])}</span>
            {community.runnersUp.length > 0 && <span className="text-muted">Runner-up: {community.runnersUp.map((w) => <Link key={w.slug} href={`/cards/${w.slug}`} className="hover:text-accent">{w.label}</Link>)}</span>}
            <a href={COMMUNITY_SOURCE.url} target="_blank" rel="noopener noreferrer" className="ml-auto text-xs text-muted underline">r/IndianCreditCards 2026 vote</a>
          </div>
        )}
        {!winner ? (
          <div className="rounded-xl border border-dashed border-line p-8 text-muted">
            We don&apos;t have enough verified reward data to rank this category yet. {excluded.length} card{excluded.length === 1 ? " was" : "s were"} considered — see why below.
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Pick icon={Crown} label="Winner" s={winner} highlight />
              <Pick icon={Medal} label="Runner-up" s={runnerUp} />
              <Pick icon={PiggyBank} label="Best budget option" s={budget} />
              <Pick icon={Sparkles} label="Best premium option" s={premium} />
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-2">
              <div>
                <h2 className="text-lg font-semibold">Why {winner.card.name} wins</h2>
                <ul className="mt-3 space-y-2 text-sm">{why.map((w) => <li key={w} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-good" />{w}</li>)}</ul>
                <h3 className="mt-6 text-sm font-medium">Main benefits</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">{winner.card.keyBenefits.slice(0, 4).map((b) => <li key={b}>• {b}</li>)}</ul>
                <h3 className="mt-6 text-sm font-medium">Major drawbacks</h3>
                <ul className="mt-2 space-y-1.5 text-sm">{winner.card.drawbacks.slice(0, 3).map((b) => <li key={b} className="flex gap-2"><ShieldAlert size={15} className="mt-0.5 shrink-0 text-bad" />{b}</li>)}</ul>
              </div>
              <div>
                <dl className="divide-y divide-line rounded-xl border border-line bg-surface text-sm">
                  {[
                    ["Annual fee", feeLabel(winner.card)],
                    ["Eligibility", winner.card.eligibility.minIncomeAnnual ? `Income from ${inr(winner.card.eligibility.minIncomeAnnual, { compact: true })}/yr` : winner.card.status === "invite-only" ? "By invitation" : "Income criterion not published"],
                    ["Effective reward rate", `${winner.calc.effectiveRate.toFixed(2)}% on this profile`],
                    ["Best user profile", winner.card.bestFor[0]],
                    ["Spend profile used", prof.label],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[150px_1fr] gap-3 p-3"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-muted">Monthly spend in this profile</summary>
                  <ul className="mt-2 grid grid-cols-2 gap-1 text-xs text-muted">{SPEND_CATEGORIES.filter((s) => profile[s.key]).map((s) => <li key={s.key}>{s.label}: {inr(profile[s.key]!)}</li>)}</ul>
                </details>
              </div>
            </div>

            <h2 className="mt-12 text-lg font-semibold">Full ranking and score breakdown</h2>
            <p className="mt-1 text-sm text-muted">Weights: {Object.entries(weights).map(([k, v]) => `${weightLabels[k as keyof typeof weightLabels]} ${Math.round(v * 100)}%`).join(" · ")}. {cat.lounge ? "Category benefit = verified lounge score (spend-gated lounges count 70%)." : ""}</p>
            <RankingTable
              weightLabels={weightLabels}
              rows={scored.map((s) => ({
                slug: s.card.slug, name: s.card.name, bank: bankBySlug(s.card.bankSlug)?.name ?? s.card.bankSlug,
                net: s.calc.net, rate: s.calc.effectiveRate, fee: s.card.fees.lifetimeFree ? 0 : s.card.fees.annual,
                score: s.score, parts: s.parts as unknown as Record<string, number>, reported: s.calc.usesReportedData,
                community: communityRoleFor(cat.slug, s.card.slug),
              }))}
            />
          </>
        )}

        {excluded.length > 0 && (
          <details className="mt-8 rounded-xl border border-line p-4 text-sm">
            <summary className="cursor-pointer font-medium">{excluded.length} cards not ranked here — and why</summary>
            <ul className="mt-3 space-y-1.5 text-muted">
              {excluded.map(({ card, calc }) => (
                <li key={card.slug}>
                  <Link href={`/cards/${card.slug}`} className="text-ink hover:text-accent">{card.name}</Link>:{" "}
                  {calc.feeCost === null ? "annual fee not verified" : card.rewards.pointValue === null && card.rewards.pointValueVerification !== "reported" ? "reward value not verified" : calc.coverage < 0.75 ? `only ${Math.round(calc.coverage * 100)}% of this profile's spend has verified rates` : cat.requireForex && card.fees.forexMarkup === null ? "forex markup not verified" : "earns nothing in this category"}
                </li>
              ))}
            </ul>
          </details>
        )}
        <p className="mt-6 text-xs text-muted">Scores are relative to the cards in our dataset, not an absolute grade. Your own spending may give a different winner — try the <Link href="/calculator" className="text-accent">calculator</Link>. {SITE.disclaimer}</p>
      </Container>
    </>
  );
}
