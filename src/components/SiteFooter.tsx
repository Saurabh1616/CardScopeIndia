import Link from "next/link";
import { SITE } from "@/lib/site";

const cols = [
  { title: "Explore", links: [["/cards", "All cards"], ["/best", "Best cards"], ["/banks", "Banks"], ["/categories", "Categories"], ["/upcoming", "Upcoming cards"]] },
  { title: "Tools", links: [["/compare", "Compare"], ["/calculator", "Rewards calculator"], ["/finder", "Card finder"], ["/changes", "Devaluation radar"]] },
  { title: "About", links: [["/methodology", "Methodology & sources"], ["/guides", "Guides"], ["/about", "About"], ["/disclaimer", "Disclaimer"], ["/privacy", "Privacy"]] },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-semibold">{SITE.name}</p>
          <p className="mt-2 text-sm text-muted">{SITE.tagline}</p>
          <p className="mt-4 text-xs leading-relaxed text-muted">{SITE.disclaimer}</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-medium">{c.title}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-ink">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-muted">
        Data last reviewed {SITE.dataDate}. Card illustrations are not actual card designs. Not affiliated with any bank.
      </div>
    </footer>
  );
}
