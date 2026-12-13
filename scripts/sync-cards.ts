/**
 * Daily automated discovery & link-health sync for CardScope India.
 * Fetches Indian credit card RSS feeds (Tier 3 "Reported" sources),
 * matches banks & tracked cards, discovers newly announced/rumored launches,
 * checks official issuer URL health, and writes src/data/live-sync.json.
 *
 * Usage: npx tsx scripts/sync-cards.ts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { cards } from "../src/data/cards";
import { banks } from "../src/data/banks";
import { upcomingCards } from "../src/data/upcoming";
import type { UpcomingCard } from "../src/lib/types";

export interface LiveFeedUpdate {
  id: string;
  title: string;
  url: string;
  published: string; // YYYY-MM-DD
  sourceTitle: string;
  summary: string;
  impact: "negative" | "positive" | "neutral";
  bankSlug?: string;
  cardSlug?: string;
}

export interface LiveSyncSnapshot {
  lastSyncedAt: string;
  dataDate: string;
  sourcesChecked: { name: string; url: string; ok: boolean; itemsFound: number }[];
  feedUpdates: LiveFeedUpdate[];
  upcomingDiscovered: UpcomingCard[];
  linkHealth: {
    checkedAt: string;
    sampleChecked: number;
    reachable: number;
  };
}

const FEEDS = [
  { name: "CardInsider", url: "https://cardinsider.com/feed/" },
  { name: "CardExpert", url: "https://www.cardexpert.in/feed/" },
  {
    name: "Google News India",
    url: "https://news.google.com/rss/search?q=credit+card+devaluation+OR+launch+OR+fees+India+when:14d&hl=en-IN&gl=IN&ceid=IN:en",
  },
];

const BANK_PATTERNS: [string, RegExp][] = [
  ["hdfc", /\bhdfc\b/i],
  ["sbi-card", /\bsbi\s*card|\bsbi\b/i],
  ["axis", /\baxis\b/i],
  ["icici", /\bicici\b/i],
  ["idfc-first", /\bidfc\b/i],
  ["amex", /\bamex\b|\bamerican express\b/i],
  ["hsbc", /\bhsbc\b/i],
  ["federal", /\bfederal bank\b/i],
  ["au", /\bau\s*(?:small finance|bank)\b|\bixigo au\b/i],
  ["indusind", /\bindusind\b/i],
  ["kotak", /\bkotak\b/i],
  ["rbl", /\brbl\b/i],
  ["yes", /\byes bank\b/i],
  ["slice", /\bslice\b/i],
  ["csb", /\bcsb\b/i],
  ["bob", /\bbobcard\b|\bbank of baroda\b/i],
  ["standard-chartered", /\bstandard chartered\b/i],
  ["indian-bank", /\bindian bank\b/i],
];

function decodeEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const m = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i").exec(block);
  return m ? decodeEntities(m[1]) : "";
}

function toIsoDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

function detectBankSlug(text: string): string | undefined {
  for (const [slug, re] of BANK_PATTERNS) {
    if (re.test(text)) return slug;
  }
  return undefined;
}

function detectCardSlug(text: string, bankSlug?: string): string | undefined {
  const lower = text.toLowerCase();
  const candidates = bankSlug ? cards.filter((c) => c.bankSlug === bankSlug) : cards;
  // Match longest card name first to avoid generic short hits
  const sorted = [...candidates].sort((a, b) => b.name.length - a.name.length);
  for (const c of sorted) {
    const shortName = c.name
      .replace(/\b(Credit Card|Bank|Card)\b/gi, "")
      .trim()
      .toLowerCase();
    if (shortName.length >= 6 && lower.includes(shortName)) {
      return c.slug;
    }
  }
  return undefined;
}

function classifyImpact(text: string): "negative" | "positive" | "neutral" {
  const lower = text.toLowerCase();
  if (
    /\b(devaluat|discontinu|hike|fee increase|remov|reduc|slash|cut|downgrad|cap|surcharge|exclud|tighten)\b/.test(
      lower,
    )
  ) {
    return "negative";
  }
  if (
    /\b(launch|partner|improv|bonus|waiver|lifetime free|zero forex|adds|introduces|new feature|rollout|rolls out)\b/.test(
      lower,
    )
  ) {
    return "positive";
  }
  return "neutral";
}

function isIndiaCreditCardRelevant(title: string, summary: string, sourceName: string): boolean {
  const text = `${title} ${summary}`.toLowerCase();
  const hasCardTopic =
    /credit card|rupay|lounge|devaluat|annual fee|joining fee|reward point|cashback|forex markup|co-brand|credit cards/.test(
      text,
    );
  if (!hasCardTopic) return false;
  if (sourceName === "CardInsider") return true;
  if (/\bin the uk\b|\bunited states\b|\busa\b|\bcanada\b|\baustralia\b/.test(text) && !/\bindia\b/.test(text)) {
    return false;
  }
  return Boolean(detectBankSlug(text) || /\bindia|rupay|rbi|npci|air india|indigo\b/.test(text));
}

async function fetchFeed(feed: { name: string; url: string }) {
  try {
    const res = await fetch(feed.url, {
      headers: { "User-Agent": "CardScopeIndiaBot/1.0 (+https://cardscopeindia.vercel.app)" },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      return { ok: false, items: [] as LiveFeedUpdate[] };
    }
    const xml = await res.text();
    const itemBlocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map((m) => m[1]);
    const parsed: LiveFeedUpdate[] = [];

    for (const block of itemBlocks) {
      const title = extractTag(block, "title");
      const url = extractTag(block, "link");
      const pubRaw = extractTag(block, "pubDate");
      const desc = extractTag(block, "description");
      const sourceTag = extractTag(block, "source");

      if (!title || !url) continue;
      if (!isIndiaCreditCardRelevant(title, desc, feed.name)) continue;

      const combined = `${title} ${desc}`;
      const bankSlug = detectBankSlug(combined);
      const cardSlug = detectCardSlug(combined, bankSlug);
      const summary = desc.length > 220 ? `${desc.slice(0, 217).trim()}...` : desc || title;

      parsed.push({
        id: slugify(`${feed.name}-${title}`),
        title,
        url,
        published: toIsoDate(pubRaw),
        sourceTitle: sourceTag ? `${feed.name} (${sourceTag})` : feed.name,
        summary,
        impact: classifyImpact(combined),
        ...(bankSlug ? { bankSlug } : {}),
        ...(cardSlug ? { cardSlug } : {}),
      });
    }
    return { ok: true, items: parsed };
  } catch (err) {
    console.warn(`[sync-cards] Feed error (${feed.name}):`, err);
    return { ok: false, items: [] as LiveFeedUpdate[] };
  }
}

async function checkLinkHealthSample(sampleSize = 20): Promise<{ sampleChecked: number; reachable: number }> {
  const uniqueUrls = [...new Set(cards.map((c) => c.officialUrl).filter(Boolean))].slice(0, sampleSize);
  let reachable = 0;

  const batchSize = 5;
  for (let i = 0; i < uniqueUrls.length; i += batchSize) {
    const batch = uniqueUrls.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (u) => {
        try {
          const res = await fetch(u, {
            method: "HEAD",
            headers: { "User-Agent": "Mozilla/5.0" },
            signal: AbortSignal.timeout(5000),
          });
          return res.status < 500;
        } catch {
          return false;
        }
      }),
    );
    reachable += results.filter(Boolean).length;
  }

  return { sampleChecked: uniqueUrls.length, reachable };
}

function discoverUpcomingCards(updates: LiveFeedUpdate[], todayIso: string): UpcomingCard[] {
  const existingSlugs = new Set(upcomingCards.map((u) => u.slug));
  const existingUrls = new Set(upcomingCards.map((u) => u.sourceUrl));
  const existingKeys = new Set(
    upcomingCards.map((u) => `${u.bankSlug}:${u.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").slice(0, 3).join(" ")}`),
  );
  const validBankSlugs = new Set(banks.map((b) => b.slug));
  const discovered: UpcomingCard[] = [];

  for (const item of updates) {
    if (!item.bankSlug || !validBankSlugs.has(item.bankSlug)) continue;
    if (existingUrls.has(item.url)) continue;

    const cleanTitle = item.title.replace(/\s*-\s*[^-]+$/, "").trim();
    const looksLikeCardLaunch =
      /\b(to launch|upcoming|launches|unveils|introduces)\b/i.test(cleanTitle) &&
      /\bcredit card\b/i.test(cleanTitle) &&
      !/\b(apple pay|google pay|samsung pay|rewards portal|lounge)\b/i.test(cleanTitle);
    if (!looksLikeCardLaunch) continue;

    const dedupeTokens = cleanTitle
      .toLowerCase()
      .replace(/\b(bank|credit|card|launches|launch|to|new|for|indian|users|and|the|with|in|india)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .join(" ");
    const key = `${item.bankSlug}:${dedupeTokens}`;
    if (existingKeys.has(key) || [...existingKeys].some((k) => k.startsWith(`${item.bankSlug}:`) && dedupeTokens && k.includes(dedupeTokens))) {
      continue;
    }

    const slug = slugify(`live-${cleanTitle}`);
    if (existingSlugs.has(slug)) continue;
    existingSlugs.add(slug);
    existingKeys.add(key);

    const isLaunched = /\blaunches\b|\bunveils\b|\bintroduces\b/i.test(cleanTitle);
    discovered.push({
      slug,
      name: cleanTitle,
      bankSlug: item.bankSlug,
      status: isLaunched ? "Officially announced" : "Reported",
      announced: item.published,
      expectedLaunch: isLaunched ? "Recently announced" : "Launch timeline not yet confirmed",
      confirmedFeatures: [],
      expectedFeatures: [item.summary],
      sourceTitle: item.sourceTitle,
      sourceUrl: item.url,
      sourceTier: 3,
      lastVerified: todayIso,
    });

    if (discovered.length >= 6) break;
  }

  return discovered;
}

async function main() {
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const dataDate = now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  console.log(`[sync-cards] Starting CardScope India sync (${now.toISOString()})...`);

  const feedResults = await Promise.all(FEEDS.map((f) => fetchFeed(f)));
  const sourcesChecked = FEEDS.map((f, idx) => ({
    name: f.name,
    url: f.url,
    ok: feedResults[idx].ok,
    itemsFound: feedResults[idx].items.length,
  }));

  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const feedUpdates: LiveFeedUpdate[] = [];

  for (const res of feedResults) {
    for (const item of res.items) {
      const titleKey = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (seenUrls.has(item.url) || seenTitles.has(titleKey)) continue;
      seenUrls.add(item.url);
      seenTitles.add(titleKey);
      feedUpdates.push(item);
    }
  }

  feedUpdates.sort((a, b) => b.published.localeCompare(a.published));
  const topUpdates = feedUpdates.slice(0, 25);
  const upcomingDiscovered = discoverUpcomingCards(topUpdates, todayIso);
  const linkHealth = await checkLinkHealthSample(20);

  const snapshot: LiveSyncSnapshot = {
    lastSyncedAt: now.toISOString(),
    dataDate,
    sourcesChecked,
    feedUpdates: topUpdates,
    upcomingDiscovered,
    linkHealth: {
      checkedAt: now.toISOString(),
      ...linkHealth,
    },
  };

  const outPath = join(__dirname, "..", "src", "data", "live-sync.json");
  writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
  console.log(
    `[sync-cards] Wrote ${outPath}: ${topUpdates.length} feed updates, ${upcomingDiscovered.length} upcoming discovered, ${linkHealth.reachable}/${linkHealth.sampleChecked} links reachable.`,
  );
}

main().catch((err) => {
  console.error("[sync-cards] Fatal error:", err);
  process.exit(1);
});
