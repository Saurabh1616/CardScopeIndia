import Link from "next/link";
import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { Prose } from "@/components/Prose";
import { BEST_CATEGORIES, DEFAULT_WEIGHTS } from "@/lib/scoring";
import { inr, PROFILES, SPEND_CATEGORIES, totalSpend } from "@/lib/spend";
import { getCards } from "@/lib/data";

export const metadata: Metadata = { title: "Methodology, sources and scoring", description: "How CardScope India sources card data, calculates rewards and ranks cards.", alternates: { canonical: "/methodology" } };

export default async function MethodologyPage() {
  const cards = await getCards();
  const sources = cards.flatMap((c) => c.sources);
  const byTier = [1, 2, 3, 4].map((t) => sources.filter((s) => s.tier === t).length);
  return (
    <>
      <PageHeader eyebrow="Methodology" title="How we source, calculate and rank">Everything that drives a number on this site is described here. If something isn&apos;t covered, treat it as a bug and report it.</PageHeader>
      <Container className="py-10">
        <Prose>
          <h2>1. Sources and the verification hierarchy</h2>
          <p>Every card field is tied to a source, and every source has a tier:</p>
          <table>
            <thead><tr><th>Tier</th><th>What it is</th><th>Can it establish fees/benefits?</th><th>In dataset</th></tr></thead>
            <tbody>
              <tr><td>1</td><td>Bank websites, T&amp;C PDFs, MITC, Key Fact Statements, bank press releases</td><td>Yes</td><td>{byTier[0]}</td></tr>
              <tr><td>2</td><td>Co-brand partner and card-network documents</td><td>Yes</td><td>{byTier[1]}</td></tr>
              <tr><td>3</td><td>Reputable financial publications</td><td>Only as “Reported”</td><td>{byTier[2]}</td></tr>
              <tr><td>4</td><td>Community discussions</td><td>Never</td><td>{byTier[3]}</td></tr>
            </tbody>
          </table>
          <p>Labels you&apos;ll see: <strong>Official source</strong> (Tier 1–2), <strong>Reported</strong> (Tier 3 only), <strong>Estimate</strong> (our own calculation or valuation, e.g. American Express point values) and <strong>Not verified</strong> (no source found — we never fill the gap with a guess). When sources disagree, the card shows a <strong>conflict</strong> notice and the less favourable reading is used in calculations.</p>
          <p>The core dataset ({cards.length} cards) was researched by hand from bank documents, and is supplemented by a daily GitHub Actions RSS discovery &amp; link-health sync pipeline (Tier 3 reported updates and newly announced cards). Unverified fields remain marked Not verified until backed by an issuer document.</p>

          <h2>2. How rewards are calculated</h2>
          <p>Each card stores, per spend category, a <strong>value-back rate</strong> = points per ₹100 × rupee value per point. The value per point is shown on every card with its basis (e.g. HDFC Regalia Gold uses ₹0.50, HDFC&apos;s stated value for flight and hotel redemptions).</p>
          <ul>
            <li>Monthly reward = Σ (category spend × rate), with any per-transaction spend cap applied first.</li>
            <li>Cap groups are applied next. If a group&apos;s rewards exceed its cap, every category in it is scaled down proportionally. Quarterly caps are divided by three.</li>
            <li>Dynamic caps (e.g. Airtel Axis utilities capped at 1× the base cashback earned) are applied after fixed caps; then any overall card cap.</li>
            <li>Milestones are added when the monthly, quarterly or annual spend (or the relevant subset, e.g. online spend for SimplyCLICK) meets the threshold.</li>
            <li>Fee cost = renewal fee × 1.18 GST, or ₹0 if annual spend (excluding rent) meets the waiver. First-year fees and welcome offers are ignored to keep it a steady-state estimate.</li>
            <li>Forex cost = international spend × markup × 1.18. Unknown markups are not deducted and are marked.</li>
            <li><strong>Net annual value</strong> = rewards + milestones − fee cost − forex cost. <strong>Effective rate</strong> = (rewards + milestones) ÷ annual spend.</li>
          </ul>
          <p>Categories without a verified rate count as ₹0. A card is only ranked when at least <strong>75%</strong> of a profile&apos;s spend falls into categories with verified (or clearly labelled reported) rates. The engine is unit-tested against card rules (caps, waivers, dynamic caps, overflow rates).</p>

          <h2>3. Reference spend profiles</h2>
          <table>
            <thead><tr><th>Profile</th><th>Monthly total</th><th>Breakdown</th></tr></thead>
            <tbody>
              {Object.entries(PROFILES).map(([k, p]) => (
                <tr key={k}><td>{p.label}</td><td className="num">{inr(totalSpend(p.spend))}</td><td className="text-xs">{SPEND_CATEGORIES.filter((s) => p.spend[s.key]).map((s) => `${s.label} ${inr(p.spend[s.key]!)}`).join(", ")}</td></tr>
              ))}
            </tbody>
          </table>

          <h2>4. Recommendation scoring</h2>
          <p>For each <Link href="/best">best-card category</Link>, eligible cards are scored 0–100 on five components, each normalised across the cards being ranked:</p>
          <ul>
            <li><strong>Net annual value</strong> ({DEFAULT_WEIGHTS.netValue * 100}%) — from the calculator above.</li>
            <li><strong>Reward rate</strong> ({DEFAULT_WEIGHTS.rewardRate * 100}%) — effective rate on the profile.</li>
            <li><strong>Fee affordability</strong> ({DEFAULT_WEIGHTS.feeAffordability * 100}%) — 100 × (1 − fee cost ÷ ₹15,000), floored at 0.</li>
            <li><strong>Category benefit</strong> ({DEFAULT_WEIGHTS.categoryBenefit * 100}%) — value back on the category&apos;s focus spends (or the lounge score for lounge categories).</li>
            <li><strong>Eligibility accessibility</strong> ({DEFAULT_WEIGHTS.eligibility * 100}%) — 100 for income ≤ ₹3L, 80 ≤ ₹6L, 60 ≤ ₹12L or unpublished, 40 ≤ ₹24L, 20 above; invite-only 10.</li>
          </ul>
          <p>Some categories re-weight these (e.g. single-merchant categories weight category benefit at 30%). The weights used are printed on each category page. Lounge score = 8 points per verified domestic visit a year (unlimited = 100), × 0.7 if a spend condition applies.</p>
          <p>Categories currently computed: {BEST_CATEGORIES.map((c) => c.title.replace("Best ", "")).join(", ")}.</p>

          <h2>5. Ratings on card pages</h2>
          <p>Ratings (out of 5) compare a card with the best card we track on the same profile. Value and rewards use the Everyday profile; travel blends Traveller-profile value (70%) with lounge score (30%); beginner suitability blends low fee (60%) and income accessibility (40%); premium suitability uses the ₹2 lakh profile. A rating is shown as “Not rated” if the card isn&apos;t rankable on that profile.</p>

          <h2>6. What we don&apos;t do</h2>
          <ul>
            <li>No sponsored placements or affiliate-driven rankings.</li>
            <li>No fake reviews, user counts or “popularity” without data.</li>
            <li>No credit-score cut-offs presented as bank rules — banks don&apos;t publish them.</li>
            <li>No collection of PAN, card numbers, CVV or OTPs. The calculator and finder run entirely in your browser.</li>
          </ul>
        </Prose>
      </Container>
    </>
  );
}
