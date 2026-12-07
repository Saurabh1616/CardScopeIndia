import Link from "next/link";
import type { Metadata } from "next";
import { getBanks, getCards } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Credit card issuers in India", description: "Banks and card issuers in the CardScope database, with their cards and recent changes.", alternates: { canonical: "/banks" } };

export default async function BanksPage() {
  const [banks, cards] = await Promise.all([getBanks(), getCards()]);
  return (
    <>
      <PageHeader eyebrow="Directory" title="Banks and issuers">Issuers whose cards we currently track. More are added as their terms are verified.</PageHeader>
      <Container className="grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {banks.map((b) => {
          const own = cards.filter((c) => c.bankSlug === b.slug);
          const cuts = own.flatMap((c) => c.changes).filter((c) => c.impact === "negative" && c.date.startsWith("2026")).length;
          return (
            <Link key={b.slug} href={`/banks/${b.slug}`} className="group rounded-xl border border-line bg-surface p-5 hover:border-muted">
              <div className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-lg" style={{ background: b.color }} aria-hidden />
                <div>
                  <p className="font-medium group-hover:text-accent">{b.name}</p>
                  <p className="text-xs text-muted">{b.type}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted">{own.length ? `${own.length} card${own.length > 1 ? "s" : ""} tracked` : "Upcoming cards only"}{cuts ? ` · ${cuts} devaluation${cuts > 1 ? "s" : ""} in 2026` : ""}</p>
            </Link>
          );
        })}
      </Container>
    </>
  );
}
