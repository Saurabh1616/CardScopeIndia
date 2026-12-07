import type { CardChange, CreditCard } from "./types";

export interface ChangeItem extends CardChange {
  card: CreditCard;
  sourceUrl?: string;
  sourceTitle?: string;
}

export function allChanges(cards: CreditCard[]): ChangeItem[] {
  return cards
    .flatMap((card) =>
      card.changes.map((ch) => {
        const src = card.sources.find((s) => s.id === ch.sourceId);
        return { ...ch, card, sourceUrl: src?.url, sourceTitle: src?.title };
      }),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}
