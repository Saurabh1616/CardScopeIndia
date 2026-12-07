import Link from "next/link";
import type { Metadata } from "next";
import { getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Credit card categories", description: "Browse Indian credit cards by type — cashback, travel, lifetime free, fuel, premium and more.", alternates: { canonical: "/categories" } };

const DESCRIPTIONS: Record<string, string> = {
  cashback: "Value back as statement credit — simplest to understand.",
  rewards: "Points you redeem for vouchers, products or travel.",
  travel: "Miles, transfer partners, lounges and travel perks.",
  shopping: "Accelerated rates on e-commerce platforms.",
  fuel: "Accelerated rewards at specific fuel brands.",
  "lifetime-free": "No joining or annual fee, ever — no spend condition.",
  premium: "Higher fees, richer travel and lifestyle benefits.",
  "super-premium": "Top-tier cards, often invite-only.",
  "co-branded": "Built with a brand partner (Swiggy, Flipkart, BPCL…).",
  "entry-level": "Low fees and accessible eligibility.",
  lounge: "Airport lounge access (check spend conditions).",
  forex: "Low or zero foreign-currency markup.",
  dining: "Accelerated rewards on restaurants and food delivery.",
  utility: "Rewards on bill payments.",
  upi: "RuPay credit cards usable on UPI.",
};

export default async function CategoriesPage() {
  const cards = await getCards();
  return (
    <>
      <PageHeader eyebrow="Browse" title="Card categories">A card can belong to several categories. Counts reflect cards currently in the database.</PageHeader>
      <Container className="grid gap-3 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(DESCRIPTIONS).map(([k, d]) => {
          const n = cards.filter((c) => c.categories.includes(k as never)).length;
          return (
            <Link key={k} href={`/cards?category=${k}`} className="rounded-xl border border-line bg-surface p-5 hover:border-muted">
              <div className="flex items-center justify-between"><p className="font-medium capitalize">{k.replace("-", " ")}</p><span className="num text-sm text-muted">{n}</span></div>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </Link>
          );
        })}
      </Container>
    </>
  );
}
