/*
 * Community picks — "2026 Credit Card Series" poll, r/IndianCreditCards (user votes).
 * This is opinion, not card data: it never feeds fees, rates or the scoring engine.
 * It is shown alongside our data-driven rankings, clearly labelled as a community vote.
 */
export interface CommunityPick {
  id: string;
  title: string;
  winners: { slug: string; label: string }[];
  runnersUp: { slug: string; label: string }[];
  /** Matching data-driven /best category, if we have one */
  best?: string;
  note?: string;
}

export const COMMUNITY_SOURCE = {
  title: "r/IndianCreditCards — 2026 Credit Card Series (community picks)",
  url: "https://www.reddit.com/r/IndianCreditCards/",
  date: "2026-12",
};

export const COMMUNITY_PICKS: CommunityPick[] = [
  { id: "travel", title: "Travel", best: "travel", winners: [{ slug: "hsbc-travelone", label: "HSBC TravelOne" }, { slug: "axis-atlas", label: "Axis Atlas" }], runnersUp: [], note: "Joint winners. Axis Atlas is closed to new applicants." },
  { id: "cashback", title: "Cashback", best: "cashback", winners: [{ slug: "hsbc-live-plus", label: "HSBC Live+" }], runnersUp: [{ slug: "amazon-pay-icici", label: "ICICI Amazon Pay" }] },
  { id: "dining", title: "Dining", best: "dining", winners: [{ slug: "hsbc-live-plus", label: "HSBC Live+" }], runnersUp: [{ slug: "hdfc-swiggy-ornge", label: "HDFC Swiggy" }] },
  { id: "beginners", title: "Beginners", best: "beginners", winners: [{ slug: "amazon-pay-icici", label: "ICICI Amazon Pay" }], runnersUp: [{ slug: "slice-upi", label: "slice" }], note: "Amazon Pay ICICI is usually easiest for existing ICICI / Amazon Prime customers." },
  { id: "ltf", title: "Lifetime free", best: "lifetime-free", winners: [{ slug: "amazon-pay-icici", label: "ICICI Amazon Pay" }], runnersUp: [{ slug: "indusind-tiger", label: "IndusInd Tiger" }] },
  { id: "fuel", title: "Fuel", best: "fuel", winners: [{ slug: "idfc-first-power-plus", label: "IDFC FIRST Power+" }], runnersUp: [{ slug: "sbi-bpcl-octane", label: "SBI BPCL Octane" }] },
  { id: "upi", title: "RuPay card for UPI", best: "upi", winners: [{ slug: "kiwi-yes-klick", label: "YES Bank Kiwi" }], runnersUp: [{ slug: "slice-upi", label: "slice" }] },
  { id: "entertainment", title: "BookMyShow / entertainment", winners: [{ slug: "sbi-card-elite", label: "SBI Elite" }], runnersUp: [{ slug: "bob-eterna", label: "BOB Eterna" }] },
  { id: "insurance", title: "Insurance premiums", winners: [{ slug: "hdfc-tata-neu-infinity", label: "HDFC Tata Neu Infinity" }], runnersUp: [{ slug: "phonepe-sbi-select-black", label: "SBI PhonePe Black" }] },
  { id: "utilities", title: "Utility bills", best: "utilities", winners: [{ slug: "hsbc-live-plus", label: "HSBC Live+" }], runnersUp: [{ slug: "phonepe-sbi-select-black", label: "SBI PhonePe Select" }] },
  { id: "forex", title: "Forex", best: "international", winners: [{ slug: "uni-goldx", label: "Uni GoldX" }], runnersUp: [{ slug: "scapia-federal", label: "Federal Bank Scapia" }] },
  { id: "rent", title: "Rent payments", winners: [{ slug: "hsbc-premier", label: "HSBC Premier" }], runnersUp: [{ slug: "axis-burgundy-private", label: "Axis Burgundy Private" }], note: "Both are relationship cards for wealth-banking customers." },
];

export type CommunityRole = "Winner" | "Runner-up";

/** Every community vote a card received, e.g. [{ title: "Cashback", role: "Winner" }] */
export function communityVotes(slug: string): { id: string; title: string; role: CommunityRole }[] {
  const out: { id: string; title: string; role: CommunityRole }[] = [];
  for (const p of COMMUNITY_PICKS) {
    if (p.winners.some((w) => w.slug === slug)) out.push({ id: p.id, title: p.title, role: "Winner" });
    else if (p.runnersUp.some((w) => w.slug === slug)) out.push({ id: p.id, title: p.title, role: "Runner-up" });
  }
  return out;
}

/** Community role for a card within a given /best category */
export function communityRoleFor(bestSlug: string, cardSlug: string): CommunityRole | undefined {
  const p = COMMUNITY_PICKS.find((x) => x.best === bestSlug);
  if (!p) return undefined;
  if (p.winners.some((w) => w.slug === cardSlug)) return "Winner";
  if (p.runnersUp.some((w) => w.slug === cardSlug)) return "Runner-up";
  return undefined;
}
