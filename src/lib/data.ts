import "server-only";
import { cards as seedCards } from "@/data/cards";
import { upcomingCards as seedUpcoming } from "@/data/upcoming";
import { banks } from "@/data/banks";
import type { CreditCard, UpcomingCard } from "./types";
import { getSupabase } from "./supabase";

/**
 * Data access. Reads published cards from Supabase when NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY are set; otherwise (or on error) serves the bundled, sourced seed data.
 */
export async function getCards(): Promise<CreditCard[]> {
  const sb = getSupabase();
  if (!sb) return seedCards;
  const { data, error } = await sb.from("credit_cards").select("profile").neq("status", "draft").order("name");
  if (error || !data?.length) {
    if (error) console.error("[data] Supabase read failed, using seed data:", error.message);
    return seedCards;
  }
  return data.map((r) => r.profile as CreditCard);
}

export async function getCard(slug: string) {
  return (await getCards()).find((c) => c.slug === slug);
}

export async function getUpcoming(): Promise<UpcomingCard[]> {
  const sb = getSupabase();
  if (!sb) return seedUpcoming;
  const { data, error } = await sb.from("upcoming_cards").select("profile").order("announced", { ascending: false });
  if (error || !data?.length) return seedUpcoming;
  return data.map((r) => r.profile as UpcomingCard);
}

export const getBanks = async () => banks;

export const dataSource = () => (getSupabase() ? "supabase" : "seed");
