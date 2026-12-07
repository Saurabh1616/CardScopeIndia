import { Suspense } from "react";
import type { Metadata } from "next";
import { getBanks, getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { CardsExplorer } from "@/components/CardsExplorer";

export const metadata: Metadata = {
  title: "All credit cards in India",
  description: "Search and filter Indian credit cards by bank, fee, network, lounge access and forex markup — every figure sourced.",
  alternates: { canonical: "/cards" },
};

export default async function CardsPage() {
  const [cards, banks] = await Promise.all([getCards(), getBanks()]);
  return (
    <>
      <PageHeader eyebrow="Database" title="All credit cards">
        {cards.length} cards with sourced fees, rewards, caps and exclusions. Filters are kept in the URL, so you can share any view.
      </PageHeader>
      <Container className="py-10">
        <Suspense fallback={<p className="text-muted">Loading filters…</p>}>
          <CardsExplorer cards={cards} banks={banks} />
        </Suspense>
      </Container>
    </>
  );
}
