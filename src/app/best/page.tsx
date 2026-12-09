import type { Metadata } from "next";
import { getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { BestGrid, type BestTile } from "@/components/BestGrid";
import { CommunityPicks } from "@/components/CommunityPicks";
import { COMMUNITY_PICKS } from "@/data/community";
import { BEST_CATEGORIES, pickHighlights, rankCards } from "@/lib/scoring";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Best credit cards in India by category", description: "Data-driven, explainable picks for cashback, travel, lounges, fuel, Amazon, Flipkart and more — plus the r/IndianCreditCards 2026 community picks.", alternates: { canonical: "/best" } };

export default async function BestPage() {
  const cards = await getCards();
  const tiles: BestTile[] = BEST_CATEGORIES.map((cat, order) => {
    const { winner, runnerUp } = pickHighlights(rankCards(cards, cat).scored);
    const cp = COMMUNITY_PICKS.find((p) => p.best === cat.slug);
    return {
      slug: cat.slug, title: cat.title, blurb: cat.blurb, order,
      winner: winner && { slug: winner.card.slug, name: winner.card.name, net: winner.calc.net, image: winner.card.image },
      runnerUp: runnerUp?.card.name,
      community: cp?.winners.map((w) => w.label).join(" / "),
    };
  });
  return (
    <>
      <PageHeader eyebrow="Recommendations" title="Best credit cards in India">
        Nothing here is hard-coded or sponsored. Each category runs every eligible card through the same calculator on a reference spend profile, then scores it with published weights. Evaluated {SITE.dataDate}.
      </PageHeader>
      <Container className="space-y-12 py-10">
        <CommunityPicks cards={cards} />
        <BestGrid tiles={tiles} />
      </Container>
    </>
  );
}
