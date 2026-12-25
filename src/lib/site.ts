import liveSync from "@/data/live-sync.json";

export const SITE = {
  name: "CardScope India",
  tagline: "Every Card. Every Benefit. One Intelligence Platform.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL ? "https://cardscopeindia.vercel.app" : "http://localhost:3000"),
  dataDate: liveSync.dataDate || "8 Dec 2026",
  disclaimer:
    "CardScope India is an independent credit card research and comparison platform. Card fees, eligibility, benefits, and offers may change. Information is provided for educational purposes and is not financial advice. Always verify details with the issuing bank before applying.",
  reportEmail: process.env.NEXT_PUBLIC_REPORT_EMAIL ?? "",
};

export const NAV = [
  { href: "/cards", label: "Cards" },
  { href: "/best", label: "Best cards" },
  { href: "/compare", label: "Compare" },
  { href: "/calculator", label: "Calculator" },
  { href: "/finder", label: "Finder" },
  { href: "/changes", label: "Devaluation radar" },
  { href: "/upcoming", label: "Upcoming" },
];

export const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
