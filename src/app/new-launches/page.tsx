import Link from "next/link";
import type { Metadata } from "next";
import { getCards, getUpcoming } from "@/lib/data";
import { Container, PageHeader } from "@/components/ui";
import { CardTile } from "@/components/CardTile";
import { fmtDate } from "@/lib/site";

export const metadata: Metadata = { title: "New credit card launches in India", description: "Credit cards launched recently in India, with verified terms.", alternates: { canonical: "/new-launches" } };

export default async function NewLaunchesPage() {
  const cards = await getCards();
  const launched = cards
    .map((c) => ({ c, launch: c.changes.find((ch) => /launch|split/i.test(ch.title) && ch.date >= "2025-06-01") }))
    .filter((x) => x.launch)
    .sort((a, b) => b.launch!.date.localeCompare(a.launch!.date));
  const upcoming = (await getUpcoming()).filter((u) => u.status === "Launched");
  return (
    <>
      <PageHeader eyebrow="New launches" title="Recently launched cards">Cards that launched in the last 18 months and whose terms we&apos;ve at least partly verified. For announcements, see the <Link href="/upcoming" className="text-accent">upcoming tracker</Link>.</PageHeader>
      <Container className="py-10">
        {launched.length === 0 && upcoming.length === 0 ? <p className="text-muted">No recent launches in the verified dataset.</p> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {launched.map(({ c, launch }) => <div key={c.slug}><p className="mb-2 text-xs text-muted">Launched {fmtDate(launch!.date)}</p><CardTile card={c} /></div>)}
          </div>
        )}
      </Container>
    </>
  );
}
