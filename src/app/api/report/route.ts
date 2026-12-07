import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { cardBySlug } from "@/data/cards";

const schema = z.object({
  cardSlug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
  field: z.string().trim().min(1).max(120),
  details: z.string().trim().min(5).max(2000),
  sourceUrl: z.union([z.literal(""), z.string().url().max(500)]).optional(),
});

// Simple in-memory rate limit (per server instance): 5 reports / 10 min / IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many reports. Try again later." }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid report" }, { status: 400 });
  if (!cardBySlug(parsed.data.cardSlug)) return NextResponse.json({ error: "Unknown card" }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY; // server-only secret; never exposed to the browser
  if (!url || !key) return NextResponse.json({ error: "Reporting is not configured on this deployment." }, { status: 503 });

  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await sb.from("reported_errors").insert({
    card_slug: parsed.data.cardSlug,
    field: parsed.data.field,
    details: parsed.data.details,
    source_url: parsed.data.sourceUrl || null,
  });
  if (error) return NextResponse.json({ error: "Could not save report" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
