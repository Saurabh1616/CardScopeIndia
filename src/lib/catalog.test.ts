import { it, expect } from "vitest";
import { cards } from "@/data/cards";
import { bankBySlug } from "@/data/banks";
it("catalog", () => {
  const slugs = cards.map(c => c.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const c of cards) expect(bankBySlug(c.bankSlug)).toBeTruthy();
  console.log("TOTAL", cards.length);
});
