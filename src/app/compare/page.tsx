import { Suspense } from "react";
import type { Metadata } from "next";
import { getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { CompareTool } from "@/components/CompareTool";

export const metadata: Metadata = { title: "Compare credit cards", description: "Compare up to 4 Indian credit cards side by side — fees, reward rates, caps, lounge access and estimated net value.", alternates: { canonical: "/compare" } };

export default async function ComparePage() {
  const cards = await getCards();
  return (
    <>
      <PageHeader eyebrow="Compare" title="Compare cards side by side">Fees, category rates, lounge rules and a net-value estimate on a spend profile you choose. The URL updates as you go, so any comparison can be shared.</PageHeader>
      <Container className="py-10">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <CompareTool cards={cards} />
        </Suspense>
      </Container>
    </>
  );
}
