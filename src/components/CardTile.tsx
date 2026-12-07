import Link from "next/link";
import type { CreditCard } from "@/lib/types";
import { bankBySlug } from "@/data/banks";
import { CardArt } from "./CardArt";
import { Badge } from "./ui";
import { headlineRates } from "@/lib/rewards";
import { inr } from "@/lib/spend";

export function feeLabel(c: CreditCard) {
  if (c.fees.lifetimeFree) return "Lifetime free";
  if (c.fees.annual === null) return "Fee not verified";
  return `${inr(c.fees.annual)} + GST`;
}

export function CardTile({ card, extra }: { card: CreditCard; extra?: React.ReactNode }) {
  const bank = bankBySlug(card.bankSlug);
  const { max } = headlineRates(card);
  const negatives = card.changes.filter((ch) => ch.impact === "negative" && ch.date >= "2026-01-01").length;
  return (
    <Link href={`/cards/${card.slug}`} className="group flex flex-col rounded-xl border border-line bg-surface p-4 transition hover:border-muted">
      <CardArt card={card} />
      <div className="mt-4 flex-1">
        <p className="text-xs text-muted">{bank?.name}</p>
        <h3 className="mt-0.5 font-medium leading-snug group-hover:text-accent">{card.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{card.summary}</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <Badge tone={card.fees.lifetimeFree ? "good" : "neutral"}>{feeLabel(card)}</Badge>
        {max !== null && <Badge tone="accent">Up to {max}%</Badge>}
        {card.status === "invite-only" && <Badge tone="warn">Invite only</Badge>}
        {negatives > 0 && <Badge tone="bad">{negatives} cut{negatives > 1 ? "s" : ""} in 2026</Badge>}
        {extra}
      </div>
    </Link>
  );
}
