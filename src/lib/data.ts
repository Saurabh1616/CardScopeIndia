import "server-only";
import { cache } from "react";
import { cards as seedCards } from "@/data/cards";
import { upcomingCards as seedUpcoming } from "@/data/upcoming";
import liveSync from "@/data/live-sync.json";
import { banks } from "@/data/banks";
import type { CreditCard, UpcomingCard } from "./types";
import { getSupabase } from "./supabase";

export interface LiveFeedUpdate {
  id: string;
  title: string;
  url: string;
  published: string;
  sourceTitle: string;
  summary: string;
  impact: "negative" | "positive" | "neutral";
  bankSlug?: string;
  cardSlug?: string;
}

function mergeUpcoming(base: UpcomingCard[], discovered: UpcomingCard[]): UpcomingCard[] {
  const seenSlugs = new Set(base.map((u) => u.slug));
  const seenUrls = new Set(base.map((u) => u.sourceUrl));
  const extra = discovered.filter((u) => !seenSlugs.has(u.slug) && !seenUrls.has(u.sourceUrl));
  return [...extra, ...base];
}

/**
 * Data access. Reads published cards from Supabase when NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY are set; otherwise (or on error) serves the bundled, sourced seed data.
 */
export const getCards = cache(async (): Promise<CreditCard[]> => {
  const sb = getSupabase();
  if (!sb) return seedCards;
  const { data, error } = await sb.from("credit_cards").select("profile").neq("status", "draft").order("name");
  if (error || !data?.length) {
    if (error) console.error("[data] Supabase read failed, using seed data:", error.message);
    return seedCards;
  }
  return data.map((r) => r.profile as CreditCard);
});

export async function getCard(slug: string) {
  return (await getCards()).find((c) => c.slug === slug);
}

export const getUpcoming = cache(async (): Promise<UpcomingCard[]> => {
  const discovered = (liveSync.upcomingDiscovered ?? []) as UpcomingCard[];
  const sb = getSupabase();
  if (!sb) return mergeUpcoming(seedUpcoming, discovered);
  const { data, error } = await sb.from("upcoming_cards").select("profile").order("announced", { ascending: false });
  if (error || !data?.length) return mergeUpcoming(seedUpcoming, discovered);
  return mergeUpcoming(
    data.map((r) => r.profile as UpcomingCard),
    discovered,
  );
});

export function getLiveFeedUpdates(): LiveFeedUpdate[] {
  return (liveSync.feedUpdates ?? []) as LiveFeedUpdate[];
}

export function getSyncMeta() {
  return {
    lastSyncedAt: liveSync.lastSyncedAt,
    dataDate: liveSync.dataDate,
    linkHealth: liveSync.linkHealth,
  };
}

export const getBanks = async () => banks;

export const dataSource = () => (getSupabase() ? "supabase" : "seed");
