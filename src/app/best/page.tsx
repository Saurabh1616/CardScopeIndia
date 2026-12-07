import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { CardArt } from "@/components/CardArt";
import { BEST_CATEGORIES, pickHighlights, rankCards } from "@/lib/scoring";
import { inr } from "@/lib/spend";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Best credit cards in India by category", description: "Data-driven, explainable picks for cashback, travel, lounges, fuel, Amazon, Flipkart and more — recalculated from sourced card data.", alternates: { canonical: "/best" } };

export default async function BestPage() {
  const cards = await getCards();
  return (
    <>
      <PageHeader eyebrow="Recommendations" title="Best credit cards in India">
        Nothing here is hard-coded or sponsored. Each category runs every eligible card through the same calculator on a reference spend profile, then scores it with published weights. Evaluated {SITE.dataDate}.
      </PageHeader>
      <Container className="grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {BEST_CATEGORIES.map((cat) => {
          const { winner, runnerUp } = pickHighlights(rankCards(cards, cat).scored);
          return (
            <Link key={cat.slug} href={`/best/${cat.slug}`} className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition hover:border-muted">
              <p className="font-medium group-hover:text-accent">{cat.title}</p>
              <p className="mt-1 text-xs text-muted">{cat.blurb}</p>
              <div className="mt-5 flex-1">
                {winner ? (
                  <div className="flex items-center gap-3">
                    <CardArt card={winner.card} size="sm" />
                    <div>
                      <p className="text-xs text-muted">Winner</p>
                      <p className="text-sm font-medium leading-snug">{winner.card.name}</p>
                      <p className="num mt-0.5 text-xs text-muted">{inr(winner.calc.net)}/yr net</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted italic">Not enough verified data to rank yet.</p>
                )}
                {runnerUp && <p className="mt-3 text-xs text-muted">Runner-up: {runnerUp.card.name}</p>}
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-accent">Full ranking <ArrowRight size={14} /></span>
            </Link>
          );
        })}
      </Container>
    </>
  );
}
