import type { MetadataRoute } from "next";
import { getCards } from "@/lib/data";
import { banks } from "@/data/banks";
import { BEST_CATEGORIES } from "@/lib/scoring";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cards = await getCards();
  const statics = ["", "/cards", "/best", "/compare", "/calculator", "/finder", "/changes", "/upcoming", "/new-launches", "/banks", "/categories", "/methodology", "/guides", "/about", "/disclaimer", "/privacy", "/contact"];
  return [
    ...statics.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...cards.map((c) => ({ url: `${SITE.url}/cards/${c.slug}`, lastModified: c.lastVerified, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...BEST_CATEGORIES.map((c) => ({ url: `${SITE.url}/best/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...banks.map((b) => ({ url: `${SITE.url}/banks/${b.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
