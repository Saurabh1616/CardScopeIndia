import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getUpcoming } from "@/lib/data";
import { bankBySlug } from "@/data/banks";
import { Badge, Container, PageHeader, Panel } from "@/components/ui";
import { fmtDate } from "@/lib/site";
import type { UpcomingStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Upcoming credit cards in India", description: "Officially announced, reported and rumoured Indian credit card launches — with status and sources. Rumours are never shown as confirmed.", alternates: { canonical: "/upcoming" } };

const STATUSES: UpcomingStatus[] = ["Rumored", "Reported", "Officially announced", "Launch date confirmed", "Launched", "Delayed", "Cancelled"];
const tone = (s: UpcomingStatus) => (s === "Rumored" ? "neutral" : s === "Reported" || s === "Delayed" ? "warn" : s === "Cancelled" ? "bad" : "accent") as "neutral" | "warn" | "bad" | "accent";

export default async function UpcomingPage() {
  const items = await getUpcoming();
  return (
    <>
      <PageHeader eyebrow="Launch tracker" title="Upcoming credit cards">
        Cards that have been announced, reported or rumoured. When a card launches and its terms are verified, it moves into the main database.
      </PageHeader>
      <Container className="py-10">
        <div className="mb-6 flex flex-wrap gap-2 text-xs text-muted">
          <span>Status ladder:</span>
          {STATUSES.map((s) => <Badge key={s} tone={tone(s)}>{s}</Badge>)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((u) => (
            <Panel key={u.slug} className="flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">{bankBySlug(u.bankSlug)?.name}{u.partner && ` × ${u.partner}`}</p>
                  <h2 className="mt-1 text-lg font-semibold">{u.name}</h2>
                </div>
                <Badge tone={tone(u.status)}>{u.status}</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-muted">Announced / reported</dt><dd>{u.announced ? fmtDate(u.announced) : "—"}</dd></div>
                <div><dt className="text-xs text-muted">Expected launch</dt><dd>{u.expectedLaunch}</dd></div>
              </dl>
              <div className="mt-4 grid flex-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Confirmed</p>
                  {u.confirmedFeatures.length ? <ul className="mt-1.5 space-y-1">{u.confirmedFeatures.map((f) => <li key={f}>• {f}</li>)}</ul> : <p className="mt-1.5 text-muted italic">Nothing confirmed yet</p>}
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Expected (unconfirmed)</p>
                  <ul className="mt-1.5 space-y-1 text-muted">{u.expectedFeatures.map((f) => <li key={f}>• {f}</li>)}</ul>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
                <a href={u.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">{u.sourceTitle} <ExternalLink size={12} /></a>
                <span>Tier {u.sourceTier} source · verified {fmtDate(u.lastVerified)}</span>
              </div>
            </Panel>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">Entries above rest on publication sources (Tier 3) from curated tracking and daily RSS discovery. We list them so you can follow them — not as confirmed products. Know of an official announcement we&apos;ve missed? Use the report link on any card page.</p>
      </Container>
    </>
  );
}
