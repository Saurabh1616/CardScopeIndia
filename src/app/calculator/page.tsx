import type { Metadata } from "next";
import { getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { RewardCalculator } from "@/components/RewardCalculator";

export const metadata: Metadata = { title: "Credit card rewards calculator", description: "Enter your monthly spends and see what each Indian credit card would actually earn after caps, exclusions, fees and forex.", alternates: { canonical: "/calculator" } };

export default async function CalculatorPage() {
  const cards = await getCards();
  return (
    <>
      <PageHeader eyebrow="Calculator" title="What would each card really pay you?">Enter your monthly spending. Every card is calculated with its own caps, exclusions, fee waiver and forex markup — and the maths is shown.</PageHeader>
      <Container className="py-10"><RewardCalculator cards={cards} /></Container>
    </>
  );
}
