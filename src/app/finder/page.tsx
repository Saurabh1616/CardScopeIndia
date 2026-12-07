import type { Metadata } from "next";
import { getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { CardFinder } from "@/components/CardFinder";

export const metadata: Metadata = { title: "Credit card finder", description: "Answer a few questions and get 3–5 Indian credit cards matched to your spending, with reasons and limitations.", alternates: { canonical: "/finder" } };

export default async function FinderPage() {
  const cards = await getCards();
  return (
    <>
      <PageHeader eyebrow="Card finder" title="Find a card that fits how you spend">Four quick steps. No PAN, phone number or login — your answers stay in your browser.</PageHeader>
      <Container className="py-10"><CardFinder cards={cards} /></Container>
    </>
  );
}
