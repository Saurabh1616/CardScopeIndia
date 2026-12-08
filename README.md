# CardScope India

**Every Card. Every Benefit. One Intelligence Platform.**

An independent Indian credit card research and comparison platform: sourced card data, a deterministic rewards engine, transparent rankings and a devaluation tracker.

> Milestone 1 (this release) = Core MVP. The admin dashboard and the automated ingestion pipeline are **not built yet** — see the roadmap. Nothing in the app claims otherwise.

## What's in this release

| Area | Status |
|---|---|
| 172 cards: 20 fully researched (category rates, caps, exclusions) + 152 catalogue entries (pass-1 verification of ICICI, Axis and IndusInd cards via CardAdvisor, marked Reported) (fees, waivers, headline benefits from issuer listings/MITC/KFS; reward tables pending) | ✅ |
| Official card images for 118 cards, hot-linked from issuer websites (scripts/card-images.json), credited, with illustration fallback | ✅ |
| Card profile pages (fees, category rates, caps, exclusions, lounge, eligibility, drawbacks, computed ratings, changelog, sources) | ✅ |
| Search + filters + sorting, state kept in the URL | ✅ |
| Compare 2–4 cards, best-in-row highlights, net-value chart, shareable URL | ✅ |
| Rewards calculator (caps, dynamic caps, milestones, fee waivers, GST, forex) | ✅ |
| Card finder quiz (no PAN / OTP / card data collected) | ✅ |
| “Best cards” — 20 categories, scored with published weights | ✅ |
| Devaluation radar + per-card changelog | ✅ |
| Upcoming-card tracker with status ladder | ✅ |
| Banks directory, categories, new launches, guides, methodology, legal pages | ✅ |
| Light/dark theme, mobile layouts, sitemap, robots, canonical URLs, JSON-LD, OG image | ✅ |
| Supabase schema (21 tables, RLS) + generated seed SQL | ✅ |
| “Report incorrect information” API (Supabase, rate-limited, validated) | ✅ |
| Admin dashboard | ⏳ Milestone 2 |
| Automated discovery/ingestion pipeline (Python + GitHub Actions) | ⏳ Milestone 3 |

## Data integrity rules

- **Tier 1** bank documents establish fees and benefits; **Tier 3** publications only appear as “Reported”; **Tier 4** community sources are never used for facts.
- Unknown values are `null` → shown as **Not verified** and counted as ₹0 in calculations.
- Source conflicts are stored on the card (`conflicts`) and shown as a warning.
- A card is ranked only if ≥75% of a profile's spend has verified rates.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # reward-engine unit tests
npm run build
```

No environment variables are required — without Supabase the site serves the typed dataset in `src/data/`.

## Connect Supabase (optional)

1. Create a project at supabase.com (free tier is enough).
2. Run `supabase/migrations/20261208000000_init.sql` in the SQL editor (or `supabase db push`).
3. `npm run db:seed:generate` → run `supabase/seed.sql` (idempotent).
4. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and (for reports) `SUPABASE_SERVICE_ROLE_KEY`.

The app reads `credit_cards.profile` (a JSON snapshot of the normalised rows) and revalidates hourly. If Supabase errors, it falls back to the bundled seed.

## Deploy (Vercel, free tier)

Import the repo in Vercel → add the env vars above → deploy. All card, bank and best-card pages are statically generated.

## Project structure

```
src/
  data/            cards.ts (sourced dataset), banks.ts, upcoming.ts
  lib/
    rewards.ts     deterministic reward engine (+ rewards.test.ts)
    scoring.ts     best-card categories, weights, ranking
    ratings.ts     explainable 0–5 ratings
    spend.ts       spend categories and reference profiles
    data.ts        Supabase-or-seed data access
  app/             routes (cards, compare, calculator, finder, best, changes, upcoming, …)
  components/      UI
supabase/          migrations + generated seed.sql
scripts/           generate-seed.ts
```

## Adding or updating a card

1. Edit `src/data/cards.ts`. Every value needs a source in `sources[]`; use `null` when you can't verify.
2. Record any change in `changes[]` with `previous`, `current`, effective `date`, `impact`, `sourceId`, `verification`.
3. `npm test && npm run build`, then `npm run db:seed:generate` if you use Supabase.

## Roadmap

- **Milestone 2 — Admin dashboard:** Supabase Auth, role-based access (`admin_users`), card editor with version history, report review queue, approve/reject changes.
- **Milestone 3 — Ingestion pipeline:** Python (BeautifulSoup, pdfplumber) on scheduled GitHub Actions: fetch registered official URLs (respecting robots.txt and rate limits), snapshot + hash documents (`card_source_snapshots`), extract into the schema, diff against published data, open draft changes for admin approval. High-impact changes are never auto-published.
- More cards (target 50+), Hindi localisation, “Card Devaluation Radar” alerts.

## Disclaimer

CardScope India is an independent credit card research and comparison platform. Card fees, eligibility, benefits, and offers may change. Information is provided for educational purposes and is not financial advice. Always verify details with the issuing bank before applying.
