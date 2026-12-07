import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Calculator, Radar, Scale, Search, Sparkles, TrendingDown } from "lucide-react";
import { getCards, getUpcoming } from "@/lib/data";
import { Badge, ButtonLink, Container, Panel } from "@/components/ui";
import { CardTile } from "@/components/CardTile";
import { CardArt } from "@/components/CardArt";
import { BEST_CATEGORIES, pickHighlights, rankCards } from "@/lib/scoring";
import { allChanges } from "@/lib/changes";
import { fmtDate, SITE } from "@/lib/site";
import { inr } from "@/lib/spend";
import { banks } from "@/data/banks";

export default async function Home() {
  const cards = await getCards();
  const upcoming = await getUpcoming();
  const changes = allChanges(cards).filter((c) => !c.upcoming).slice(0, 6);
  const best = (slug: string) => {
    const cat = BEST_CATEGORIES.find((c) => c.slug === slug)!;
    return { cat, ...pickHighlights(rankCards(cards, cat).scored) };
  };
  const featured = ["cashback", "travel", "lifetime-free"].map(best);
  const negatives2026 = allChanges(cards).filter((c) => c.impact === "negative" && c.date.startsWith("2026")).length;
  const sourceCount = cards.reduce((a, c) => a + c.sources.length, 0);
  const hero = cards.filter((c) => ["hdfc-infinia-metal", "axis-atlas", "sbi-cashback"].includes(c.slug));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-glow absolute inset-0" />
        <div className="grid-lines absolute inset-0" />
        <Container className="relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="fade-up">
            <Badge tone="accent" className="mb-5">
              <BadgeCheck size={13} /> {cards.length} cards · {sourceCount} cited sources · reviewed {SITE.dataDate}
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              Find the right credit card. <span className="text-accent">Maximize every rupee.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Explore, compare, and discover India&apos;s credit cards with verified benefits, transparent rewards, and intelligent recommendations.
            </p>
            <form action="/cards" className="mt-8 flex max-w-xl items-center gap-2 rounded-xl border border-line bg-surface p-1.5 shadow-sm">
              <Search size={18} className="ml-2 text-muted" />
              <input name="q" placeholder="Search a card or bank — e.g. Millennia, Axis, lounge" aria-label="Search cards" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted" />
              <button className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg">Search</button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <ButtonLink href="/finder" variant="ghost"><Sparkles size={15} /> Find my card</ButtonLink>
              <ButtonLink href="/compare" variant="ghost"><Scale size={15} /> Compare cards</ButtonLink>
              <ButtonLink href="/upcoming" variant="ghost"><Radar size={15} /> Upcoming launches</ButtonLink>
            </div>
          </div>
          <div className="relative hidden h-[340px] lg:block" aria-hidden>
            {hero.map((c, i) => (
              <div key={c.slug} className="absolute w-72 transition" style={{ top: i * 70, left: i * 60, transform: `rotate(${-8 + i * 6}deg)`, zIndex: 3 - i }}>
                <CardArt card={c} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Trust strip */}
      <Container className="grid gap-4 py-10 sm:grid-cols-3">
        {[
          { icon: BadgeCheck, t: "Sourced, not scraped-and-guessed", d: "Every figure links to the bank document it came from. Missing data says “Not verified”." },
          { icon: Calculator, t: "Deterministic maths", d: "Rewards are calculated from caps, exclusions and fees — no AI guesswork, no sponsored rankings." },
          { icon: TrendingDown, t: `${negatives2026} devaluations tracked in 2026`, d: "We log what changed, when, and the source — so you know before your renewal." },
        ].map(({ icon: I, t, d }) => (
          <div key={t} className="flex gap-3">
            <I size={20} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="font-medium">{t}</p>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          </div>
        ))}
      </Container>

      {/* Best picks */}
      <Container className="py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Top picks right now</h2>
            <p className="mt-1 text-sm text-muted">Calculated from reference spend profiles. Rankings update whenever card data changes.</p>
          </div>
          <Link href="/best" className="hidden items-center gap-1 text-sm text-accent sm:flex">All categories <ArrowRight size={15} /></Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {featured.map(({ cat, winner, runnerUp }) =>
            winner ? (
              <Panel key={cat.slug} className="p-5">
                <p className="font-mono text-xs uppercase tracking-wider text-muted">{cat.title.replace("Best ", "")}</p>
                <Link href={`/cards/${winner.card.slug}`} className="mt-4 flex items-center gap-4">
                  <CardArt card={winner.card} size="sm" />
                  <div>
                    <p className="font-medium leading-snug hover:text-accent">{winner.card.name}</p>
                    <p className="num mt-1 text-sm text-muted">Net {inr(winner.calc.net)}/yr · {winner.calc.effectiveRate.toFixed(2)}% back</p>
                  </div>
                </Link>
                {runnerUp && <p className="mt-4 border-t border-line pt-3 text-xs text-muted">Runner-up: <Link className="text-ink hover:text-accent" href={`/cards/${runnerUp.card.slug}`}>{runnerUp.card.name}</Link></p>}
                <Link href={`/best/${cat.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm text-accent">See why <ArrowUpRight size={14} /></Link>
              </Panel>
            ) : null,
          )}
        </div>
      </Container>

      {/* Radar + upcoming */}
      <Container className="grid gap-6 py-10 lg:grid-cols-[1.4fr_1fr]">
        <Panel className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><TrendingDown size={18} className="text-bad" /> Devaluation radar</h2>
            <Link href="/changes" className="text-sm text-accent">Full changelog</Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {changes.map((c, i) => (
              <li key={i} className="flex items-start gap-3 py-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${c.impact === "negative" ? "bg-bad" : c.impact === "positive" ? "bg-good" : "bg-muted"}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm"><Link href={`/cards/${c.card.slug}`} className="font-medium hover:text-accent">{c.card.name}</Link> — {c.title}</p>
                  <p className="mt-0.5 text-xs text-muted">Effective {fmtDate(c.date)} {c.verification === "reported" && "· reported"}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Radar size={18} className="text-accent" /> Upcoming cards</h2>
            <Link href="/upcoming" className="text-sm text-accent">Tracker</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {upcoming.map((u) => (
              <li key={u.slug} className="rounded-lg border border-line p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{u.name}</p>
                  <Badge tone={u.status === "Rumored" ? "neutral" : u.status === "Reported" ? "warn" : "accent"}>{u.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">{u.expectedLaunch}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </Container>

      {/* Lifetime free + all */}
      <Container className="py-10">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Lifetime-free cards</h2>
          <Link href="/cards?fee=free" className="text-sm text-accent">View all</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.filter((c) => c.fees.lifetimeFree).slice(0, 4).map((c) => <CardTile key={c.slug} card={c} />)}
        </div>
      </Container>

      {/* Tools */}
      <Container className="grid gap-4 py-10 md:grid-cols-3">
        {[
          { href: "/calculator", icon: Calculator, t: "Rewards calculator", d: "Enter your monthly spends and see what each card really pays after caps and fees." },
          { href: "/finder", icon: Sparkles, t: "Smart card finder", d: "Answer a few questions — get 3–5 matches with reasons and limitations." },
          { href: "/banks", icon: Scale, t: `Bank directory`, d: `${banks.length} issuers, their cards and recent changes.` },
        ].map(({ href, icon: I, t, d }) => (
          <Link key={href} href={href} className="group rounded-xl border border-line bg-surface p-6 transition hover:border-muted">
            <I size={20} className="text-accent" />
            <p className="mt-4 font-medium group-hover:text-accent">{t}</p>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </Link>
        ))}
      </Container>

      <Container className="py-6">
        <p className="rounded-xl border border-line bg-surface-2 p-4 text-xs leading-relaxed text-muted">{SITE.disclaimer}</p>
      </Container>
    </>
  );
}
