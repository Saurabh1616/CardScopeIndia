import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AlertTriangle, ArrowUpRight, Check, ChevronRight, Minus, Plane, Scale, ShieldAlert, X } from "lucide-react";
import { getCard, getCards } from "@/lib/data";
import { bankBySlug } from "@/data/banks";
import { communityVotes } from "@/data/community";
import { Badge, Container, NotVerified, Panel, SourceList, Stat, VerificationBadge } from "@/components/ui";
import { CardArt } from "@/components/CardArt";
import { ReportForm } from "@/components/ReportForm";
import { CardTile, feeLabel } from "@/components/CardTile";
import { computeRatings } from "@/lib/ratings";
import { calculate, GST, headlineRates } from "@/lib/rewards";
import { inr, SPEND_CATEGORIES } from "@/lib/spend";
import { fmtDate, SITE } from "@/lib/site";
import type { CreditCard, SpendCategory } from "@/lib/types";

export async function generateStaticParams() {
  return (await getCards()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const card = await getCard((await params).slug);
  if (!card) return {};
  return {
    title: `${card.name} — fees, rewards, caps & changes`,
    description: card.summary,
    alternates: { canonical: `/cards/${card.slug}` },
    openGraph: { title: card.name, description: card.summary },
  };
}

const lounge = (n: number | "unlimited" | null) => (n === null ? null : n === "unlimited" ? "Unlimited" : n === 0 ? "None" : `${n} / year`);

function Section({ id, title, children, aside }: { id: string; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-line py-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 py-2.5 text-sm">
      <dt className="text-muted">{k}</dt>
      <dd>{v ?? <NotVerified />}</dd>
    </div>
  );
}

function topCategory(card: CreditCard): SpendCategory | null {
  const entries = Object.entries(card.rewards.rules).filter(([, r]) => r?.rate) as [SpendCategory, { rate: number }][];
  if (!entries.length) return null;
  return entries.sort((a, b) => b[1].rate - a[1].rate)[0][0];
}

export default async function CardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = await getCards();
  const card = all.find((c) => c.slug === slug);
  if (!card) notFound();
  const bank = bankBySlug(card.bankSlug);
  const ratings = computeRatings(card, all);
  const { max, base } = headlineRates(card);
  const top = topCategory(card);
  const example = top ? calculate(card, { [top]: 20000 }) : null;
  const topLabel = SPEND_CATEGORIES.find((c) => c.key === top)?.label;
  const ex40 = calculate(card, { amazon: 5000, flipkart: 3000, foodDelivery: 5000, onlineShopping: 4000, grocery: 7000, dining: 3000, travel: 3000, fuel: 3000, utilities: 3000, offline: 4000 });
  const similar = all.filter((c) => c.slug !== card.slug && c.categories.some((x) => card.categories.includes(x))).slice(0, 3);
  const groups = card.rewards.capGroups ?? {};

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreditCard",
    name: card.name,
    url: `${SITE.url}/cards/${card.slug}`,
    provider: { "@type": "BankOrCreditUnion", name: bank?.name },
    annualPercentageRate: undefined,
    feesAndCommissionsSpecification: card.fees.lifetimeFree ? "No joining or annual fee" : card.fees.annual !== null ? `Annual fee ₹${card.fees.annual} + GST` : undefined,
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Cards", item: `${SITE.url}/cards` },
      { "@type": "ListItem", position: 2, name: bank?.name, item: `${SITE.url}/banks/${card.bankSlug}` },
      { "@type": "ListItem", position: 3, name: card.name, item: `${SITE.url}/cards/${card.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbs]) }} />
      <div className="border-b border-line">
        <Container className="py-10">
          <nav className="mb-6 flex items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
            <Link href="/cards" className="hover:text-ink">Cards</Link> <ChevronRight size={12} />
            <Link href={`/banks/${card.bankSlug}`} className="hover:text-ink">{bank?.name}</Link> <ChevronRight size={12} />
            <span className="text-ink">{card.name}</span>
          </nav>
          <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
            <div>
              <div className="flex flex-wrap gap-2">
                {card.categories.map((c) => <Badge key={c}>{c.replace("-", " ")}</Badge>)}
                {card.status === "invite-only" && <Badge tone="warn">Invite only</Badge>}
                {communityVotes(card.slug).map((v) => <Link key={v.id} href="/best"><Badge tone="accent">Community {v.role.toLowerCase()} · {v.title}</Badge></Link>)}
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{card.name}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted">{card.summary}</p>
              <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
                <Stat label="Annual fee" value={feeLabel(card)} sub={card.fees.waiverSpend ? `Waived at ${inr(card.fees.waiverSpend, { compact: true })}/yr` : card.fees.lifetimeFree ? "No conditions" : undefined} />
                <Stat label="Top rate" value={max !== null ? `${max}%` : "—"} sub={base !== null ? `Base ${base}%` : undefined} />
                <Stat label="Forex markup" value={card.fees.forexMarkup !== null ? `${card.fees.forexMarkup}%` : "—"} sub={card.fees.forexMarkup === null ? "Not verified" : "+ GST"} />
                <Stat label="Lounge (domestic)" value={lounge(card.lounge.domesticPerYear) ?? "—"} sub={card.lounge.condition && /spen[dt]/i.test(card.lounge.condition) ? "Spend-gated" : undefined} />
              </dl>
              <div className="mt-8 flex flex-wrap gap-2">
                <a href={card.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-bg">Official page <ArrowUpRight size={15} /></a>
                <Link href={`/compare?cards=${card.slug}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 text-sm"><Scale size={15} /> Compare</Link>
                <Link href="/calculator" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 text-sm">Calculate with my spends</Link>
              </div>
            </div>
            <div>
              <CardArt card={card} size="lg" />
              <Panel className="mt-4 p-4 text-sm">
                <p className="flex items-center justify-between"><span className="text-muted">Last verified</span> <span>{fmtDate(card.lastVerified)}</span></p>
                <p className="mt-2 flex items-center justify-between"><span className="text-muted">Sources</span> <a href="#sources" className="text-accent">{card.sources.length} cited</a></p>
                <p className="mt-2 flex items-center justify-between"><span className="text-muted">Not verified</span> <span>{card.notVerified.length} field{card.notVerified.length === 1 ? "" : "s"}</span></p>
                <p className="mt-3 border-t border-line pt-3 text-xs text-muted">Data may change. Confirm with {bank?.name} before applying.</p>
              </Panel>
            </div>
          </div>
        </Container>
      </div>

      <Container>
        <nav className="sticky top-14 z-30 -mx-4 flex gap-1 overflow-x-auto border-b border-line bg-bg/90 px-4 py-2 text-sm backdrop-blur sm:mx-0 sm:px-0" aria-label="Sections">
          {[["overview", "Overview"], ["fees", "Fees"], ["rewards", "Rewards"], ["travel", "Travel"], ["eligibility", "Eligibility"], ["drawbacks", "Drawbacks"], ["verdict", "Verdict"], ["changes", "Changelog"], ["sources", "Sources"]].map(([id, l]) => (
            <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-md px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-ink">{l}</a>
          ))}
        </nav>

        {card.conflicts?.length ? (
          <div className="mt-6 rounded-xl border border-warn/40 bg-warn-soft p-4 text-sm">
            <p className="flex items-center gap-2 font-medium text-warn"><AlertTriangle size={16} /> Sources disagree — flagged for manual review</p>
            <ul className="mt-2 space-y-1 text-muted">{card.conflicts.map((c) => <li key={c.field}><span className="text-ink">{c.field}:</span> {c.detail}</li>)}</ul>
          </div>
        ) : null}

        <Section id="overview" title="Overview">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <p className="text-sm font-medium">Key benefits</p>
              <ul className="mt-3 space-y-2 text-sm">{card.keyBenefits.map((b) => <li key={b} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-good" />{b}</li>)}</ul>
            </div>
            <div>
              <p className="text-sm font-medium">Who should get it</p>
              <ul className="mt-3 space-y-2 text-sm">{card.bestFor.map((b) => <li key={b} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-accent" />{b}</li>)}</ul>
            </div>
            <div>
              <p className="text-sm font-medium">Who should avoid it</p>
              <ul className="mt-3 space-y-2 text-sm">{card.avoidIf.map((b) => <li key={b} className="flex gap-2"><X size={16} className="mt-0.5 shrink-0 text-bad" />{b}</li>)}</ul>
            </div>
          </div>
          <dl className="mt-8 grid gap-x-10 divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-y-0">
            <div className="divide-y divide-line">
              <Row k="Issuer" v={<Link className="hover:text-accent" href={`/banks/${card.bankSlug}`}>{bank?.name}</Link>} />
              <Row k="Network(s)" v={card.networks.join(", ")} />
              <Row k="Tier" v={<span className="capitalize">{card.tier.replace("-", " ")}</span>} />
            </div>
            <div className="divide-y divide-line">
              <Row k="Availability" v={<span className="capitalize">{card.status.replace("-", " ")}</span>} />
              <Row k="Welcome benefit" v={card.welcome} />
              <Row k="Official page" v={<a href={card.officialUrl} target="_blank" rel="noopener noreferrer" className="break-all text-accent">{new URL(card.officialUrl).hostname}</a>} />
            </div>
          </dl>
        </Section>

        <Section id="fees" title="Fees and charges">
          <dl className="max-w-2xl divide-y divide-line border-y border-line">
            <Row k="Joining fee" v={card.fees.joining === null ? null : card.fees.joining === 0 ? "Nil" : `${inr(card.fees.joining)} + GST (${inr(card.fees.joining * (1 + GST))} incl. 18% GST)`} />
            <Row k="Annual / renewal fee" v={card.fees.lifetimeFree ? <span className="text-good">Nil — lifetime free (no spend condition)</span> : card.fees.annual === null ? null : `${inr(card.fees.annual)} + GST (${inr(card.fees.annual * (1 + GST))} incl. GST)`} />
            {card.fees.firstYearNote && <Row k="First year" v={card.fees.firstYearNote} />}
            <Row k="Fee waiver" v={card.fees.lifetimeFree ? "Not needed" : card.fees.waiverNote ?? (card.fees.waiverSpend ? `Spend ${inr(card.fees.waiverSpend)} a year` : null)} />
            <Row k="Forex markup" v={card.fees.forexMarkup === null ? null : `${card.fees.forexMarkup}% + GST${card.fees.forexNote ? ` — ${card.fees.forexNote}` : ""}`} />
            {card.fees.other?.map((o) => <Row key={o.label} k={o.label} v={o.value} />)}
            <Row k="Interest rate, late fees, cash withdrawal" v={<span className="text-muted">See the bank&apos;s MITC/KFS — <a className="text-accent" href="#sources">sources</a></span>} />
          </dl>
          {!card.fees.lifetimeFree && card.fees.waiverSpend && (
            <p className="mt-3 max-w-2xl text-xs text-muted">This is a <strong>conditional fee waiver</strong>, not a lifetime-free card: miss the spend target and the renewal fee is charged.</p>
          )}
        </Section>

        <Section id="rewards" title="Reward structure" aside={<VerificationBadge v={card.rewards.pointValueVerification} />}>
          <div className="grid gap-4 md:grid-cols-3">
            <Panel className="p-4"><p className="text-xs uppercase tracking-wide text-muted">Currency</p><p className="mt-1 font-medium">{card.rewards.currency}</p></Panel>
            <Panel className="p-4"><p className="text-xs uppercase tracking-wide text-muted">Value used</p><p className="mt-1 font-medium">{card.rewards.pointValue === null ? "Not verified" : `₹${card.rewards.pointValue} per unit`}</p><p className="mt-1 text-xs text-muted">{card.rewards.pointValueBasis}</p></Panel>
            <Panel className="p-4"><p className="text-xs uppercase tracking-wide text-muted">Expiry</p><p className="mt-1 font-medium">{card.rewards.expiry ?? "Not verified"}</p></Panel>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
                <tr><th className="px-4 py-3">Spend category</th><th className="px-4 py-3">Value back</th><th className="px-4 py-3">Rule</th><th className="px-4 py-3">Cap / conditions</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SPEND_CATEGORIES.map(({ key, label }) => {
                  const r = card.rewards.rules[key];
                  return (
                    <tr key={key}>
                      <td className="px-4 py-3 font-medium">{label}</td>
                      <td className="num px-4 py-3">
                        {!r || r.rate === null ? <NotVerified /> : r.rate === 0 ? <span className="text-bad">0% — excluded</span> : <span className="font-semibold">{r.rate}%</span>}
                        {r?.verification === "reported" && <Badge tone="warn" className="ml-2">reported</Badge>}
                      </td>
                      <td className="px-4 py-3 text-muted">{r?.label ?? "—"}</td>
                      <td className="px-4 py-3 text-muted">
                        {r?.capGroup ? groups[r.capGroup]?.label : r?.spendCap ? `Above ${inr(r.spendCap)}/month earns ${r.overflowRate}%` : "—"}
                        {r?.note && <span className="mt-1 block text-xs">{r.note}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {card.rewards.totalMonthlyCap && <p className="mt-3 text-sm text-muted">Overall cap: {inr(card.rewards.totalMonthlyCap)} per statement cycle across all categories.</p>}

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Excluded transactions</p>
              {card.rewards.exclusions.length ? <ul className="mt-2 flex flex-wrap gap-1.5">{card.rewards.exclusions.map((e) => <li key={e}><Badge>{e}</Badge></li>)}</ul> : <p className="mt-2"><NotVerified /></p>}
              {card.rewards.notes?.map((n) => <p key={n} className="mt-3 text-sm text-muted">• {n}</p>)}
            </div>
            <div>
              <p className="text-sm font-medium">Milestones</p>
              {card.milestones.length ? (
                <ul className="mt-2 space-y-2 text-sm">{card.milestones.map((m) => <li key={m.label} className="flex items-start gap-2"><Check size={15} className="mt-0.5 text-good" /><span>{m.label}{m.verification === "estimate" && <Badge className="ml-2">value estimated</Badge>}</span></li>)}</ul>
              ) : <p className="mt-2"><NotVerified>No current milestones verified</NotVerified></p>}
            </div>
          </div>

          {example && top && (
            <Panel className="mt-6 p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-accent">Worked example</p>
              <p className="mt-2">
                If you spend <strong>₹20,000 a month on {topLabel?.toLowerCase()}</strong>, you&apos;d earn about <strong className="num">{inr(example.monthlyReward)}</strong> a month — <strong className="num">{inr(example.annualReward)}</strong> a year
                {example.capsHit.length > 0 && <> (capped: {example.capsHit.join("; ")})</>}.
              </p>
              <p className="mt-3 text-sm text-muted">
                On a mixed ₹40,000/month profile the estimate is <span className="num text-ink">{inr(ex40.annualReward + ex40.milestoneValue)}</span> a year gross,
                {ex40.feeCost !== null ? <> <span className="num text-ink">{inr(ex40.net)}</span> net of fees</> : " fee not verified"}
                {ex40.coverage < 1 && <> — {Math.round((1 - ex40.coverage) * 100)}% of that spend is in categories we couldn&apos;t verify and is counted as zero</>}.
              </p>
              <p className="mt-2 text-xs text-muted">Assumptions: rates and caps as listed above, point value as stated, eligible merchants only. Not a guarantee.</p>
            </Panel>
          )}
        </Section>

        <Section id="travel" title="Travel and lounge benefits" aside={card.lounge.verification ? <VerificationBadge v={card.lounge.verification} /> : undefined}>
          <dl className="max-w-2xl divide-y divide-line border-y border-line">
            <Row k="Domestic lounges" v={lounge(card.lounge.domesticPerYear)} />
            <Row k="International lounges" v={lounge(card.lounge.internationalPerYear)} />
            <Row k="Conditions" v={card.lounge.condition} />
            <Row k="Forex markup" v={card.fees.forexMarkup === null ? null : `${card.fees.forexMarkup}% + GST`} />
          </dl>
          {card.otherBenefits.length > 0 && (
            <div className="mt-6">
              <p className="flex items-center gap-2 text-sm font-medium"><Plane size={15} /> Other benefits</p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted">{card.otherBenefits.map((b) => <li key={b}>• {b}</li>)}</ul>
            </div>
          )}
        </Section>

        <Section id="eligibility" title="Eligibility">
          <dl className="max-w-2xl divide-y divide-line border-y border-line">
            <Row k="Minimum income" v={card.eligibility.minIncomeAnnual ? `${inr(card.eligibility.minIncomeAnnual)} a year${card.eligibility.incomeNote ? ` — ${card.eligibility.incomeNote}` : ""}` : card.eligibility.incomeNote ?? null} />
            <Row k="Minimum age" v={card.eligibility.minAge ? `${card.eligibility.minAge} years` : null} />
            {card.eligibility.notes && <Row k="Notes" v={card.eligibility.notes} />}
            <Row k="Credit score" v={<span className="text-muted">Banks don&apos;t publish a cut-off. A higher score helps, but approval isn&apos;t guaranteed.</span>} />
          </dl>
        </Section>

        <Section id="drawbacks" title="Drawbacks and hidden costs">
          <ul className="grid gap-3 md:grid-cols-2">
            {card.drawbacks.map((d) => <li key={d} className="flex gap-3 rounded-lg border border-line p-3 text-sm"><ShieldAlert size={16} className="mt-0.5 shrink-0 text-bad" />{d}</li>)}
          </ul>
          {card.notVerified.length > 0 && (
            <p className="mt-5 text-sm text-muted"><span className="text-ink">Not verified yet:</span> {card.notVerified.join(" · ")}</p>
          )}
        </Section>

        <Section id="verdict" title="Verdict">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ratings.map((r) => (
              <Panel key={r.key} className={`p-4 ${r.key === "overall" ? "border-accent/50" : ""}`}>
                <p className="text-xs uppercase tracking-wide text-muted">{r.label}</p>
                <p className="num mt-1 text-2xl font-semibold">{r.value === null ? <span className="text-base font-normal text-muted">Not rated</span> : <>{r.value.toFixed(1)}<span className="text-sm text-muted">/5</span></>}</p>
                <p className="mt-2 text-xs text-muted">{r.basis}</p>
              </Panel>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">Ratings are computed, not editorial — see the <Link href="/methodology" className="text-accent">methodology</Link>. A card is “Not rated” when too little of a profile&apos;s spend has verified reward data.</p>
        </Section>

        <Section id="changes" title="Changelog">
          {card.changes.length === 0 ? <p className="text-sm text-muted">No changes recorded since we started tracking.</p> : (
            <ol className="relative space-y-6 border-l border-line pl-6">
              {[...card.changes].sort((a, b) => b.date.localeCompare(a.date)).map((ch, i) => {
                const src = card.sources.find((s) => s.id === ch.sourceId);
                return (
                  <li key={i}>
                    <span className={`absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full ${ch.impact === "negative" ? "bg-bad" : ch.impact === "positive" ? "bg-good" : "bg-muted"}`} />
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{ch.title}</p>
                      <Badge tone={ch.impact === "negative" ? "bad" : ch.impact === "positive" ? "good" : "neutral"}>{ch.impact === "negative" ? "Devaluation" : ch.impact === "positive" ? "Improvement" : "Change"}</Badge>
                      {ch.upcoming && <Badge tone="warn">Upcoming</Badge>}
                      <VerificationBadge v={ch.verification} />
                    </div>
                    <p className="mt-1 text-xs text-muted">Effective {fmtDate(ch.date)}</p>
                    <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                      {ch.previous && <p className="flex gap-2 text-muted"><Minus size={15} className="mt-0.5 shrink-0" /> Before: {ch.previous}</p>}
                      <p className="flex gap-2"><ArrowUpRight size={15} className="mt-0.5 shrink-0" /> Now: {ch.current}</p>
                    </div>
                    {src && <a href={src.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs text-accent">Source: {src.title}</a>}
                  </li>
                );
              })}
            </ol>
          )}
        </Section>

        <Section id="sources" title="Sources">
          <SourceList sources={card.sources} />
          <div className="mt-6"><ReportForm cardSlug={card.slug} cardName={card.name} fallbackEmail={SITE.reportEmail || undefined} /></div>
        </Section>

        {similar.length > 0 && (
          <section className="border-t border-line py-10">
            <h2 className="mb-5 text-xl font-semibold">Similar cards</h2>
            <div className="grid gap-4 sm:grid-cols-3">{similar.map((c) => <CardTile key={c.slug} card={c} />)}</div>
          </section>
        )}
      </Container>
    </>
  );
}
