import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getBanks, getCards, getUpcoming } from "@/lib/data";
import { banks as allBanks } from "@/data/banks";
import { Badge, Container, PageHeader } from "@/components/ui";
import { CardTile } from "@/components/CardTile";

export function generateStaticParams() {
  return allBanks.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = allBanks.find((x) => x.slug === slug);
  return b ? { title: `${b.name} credit cards`, description: `Fees, rewards and recent changes for ${b.name} credit cards.`, alternates: { canonical: `/banks/${b.slug}` } } : {};
}

export default async function BankPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bank = (await getBanks()).find((b) => b.slug === slug);
  if (!bank) notFound();
  const cards = (await getCards()).filter((c) => c.bankSlug === slug);
  const upcoming = (await getUpcoming()).filter((u) => u.bankSlug === slug);
  return (
    <>
      <PageHeader eyebrow={bank.type} title={`${bank.name} credit cards`}>
        <a href={bank.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">Official credit card page <ExternalLink size={13} /></a>
      </PageHeader>
      <Container className="py-10">
        {cards.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map((c) => <CardTile key={c.slug} card={c} />)}</div> : <p className="text-muted">No verified cards for this issuer yet.</p>}
        {upcoming.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold">Upcoming</h2>
            <ul className="mt-3 space-y-2">{upcoming.map((u) => <li key={u.slug} className="flex items-center gap-2 text-sm">{u.name} <Badge>{u.status}</Badge></li>)}</ul>
          </div>
        )}
      </Container>
    </>
  );
}
