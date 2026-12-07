-- CardScope India — initial schema
-- Normalised tables for fees, rewards, sources, versions and changes, plus a `profile` JSONB
-- snapshot on credit_cards that the web app reads (rebuilt from the normalised rows on publish).

create extension if not exists "pgcrypto";

-- ───────── enums ─────────
create type card_status as enum ('draft', 'active', 'invite-only', 'not-accepting', 'discontinued');
create type card_tier as enum ('entry', 'mid', 'premium', 'super-premium');
create type verification as enum ('verified', 'reported', 'estimate', 'unverified');
create type change_impact as enum ('negative', 'positive', 'neutral');
create type upcoming_status as enum ('Rumored', 'Reported', 'Officially announced', 'Launch date confirmed', 'Launched', 'Cancelled', 'Delayed');
create type review_status as enum ('pending', 'approved', 'rejected', 'needs_review');
create type admin_role as enum ('editor', 'reviewer', 'admin');

-- ───────── reference ─────────
create table banks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  type text not null,
  website text not null,
  color text,
  created_at timestamptz not null default now()
);

create table card_categories (
  slug text primary key,
  name text not null,
  description text
);

-- ───────── cards ─────────
create table credit_cards (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  bank_id uuid not null references banks(id) on delete restrict,
  name text not null,
  networks text[] not null default '{}',
  tier card_tier not null,
  status card_status not null default 'draft',
  official_url text not null,
  summary text,
  annual_fee integer check (annual_fee >= 0),
  joining_fee integer check (joining_fee >= 0),
  lifetime_free boolean not null default false,
  forex_markup numeric(5,2) check (forex_markup >= 0),
  last_verified date,
  data_completeness smallint check (data_completeness between 0 and 100),
  profile jsonb not null,               -- full CreditCard document served to the site
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index credit_cards_bank_idx on credit_cards(bank_id);
create index credit_cards_status_idx on credit_cards(status);
create index credit_cards_fee_idx on credit_cards(annual_fee);

create table card_category_map (
  card_id uuid references credit_cards(id) on delete cascade,
  category_slug text references card_categories(slug) on delete cascade,
  primary key (card_id, category_slug)
);

create table card_sources (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references credit_cards(id) on delete cascade,
  source_key text not null,
  title text not null,
  url text not null,
  tier smallint not null check (tier between 1 and 4),
  source_type text,
  date_accessed date not null,
  date_published date,
  last_verified date,
  fields text[] not null default '{}',
  reliability smallint check (reliability between 0 and 100),
  unique (card_id, source_key)
);

create table card_fees (
  card_id uuid primary key references credit_cards(id) on delete cascade,
  joining_fee integer,
  annual_fee integer,
  gst_applicable boolean not null default true,
  waiver_spend integer,
  waiver_note text,
  forex_markup numeric(5,2),
  other jsonb not null default '[]',
  source_id uuid references card_sources(id),
  verification verification not null default 'unverified'
);

create table card_eligibility (
  card_id uuid primary key references credit_cards(id) on delete cascade,
  min_income_annual integer,
  min_age smallint,
  max_age smallint,
  notes text,
  source_id uuid references card_sources(id)
);

create table card_rewards (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references credit_cards(id) on delete cascade,
  spend_category text not null,
  rate_pct numeric(6,3),               -- null = not verified, 0 = excluded
  label text,
  cap_group text,
  monthly_cap integer,
  spend_cap integer,
  overflow_rate numeric(6,3),
  note text,
  verification verification not null default 'verified',
  source_id uuid references card_sources(id),
  unique (card_id, spend_category)
);

create table card_benefits (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references credit_cards(id) on delete cascade,
  kind text not null check (kind in ('welcome', 'milestone', 'lounge', 'travel', 'dining', 'insurance', 'other')),
  description text not null,
  spend_threshold integer,
  period text check (period in ('month', 'quarter', 'year')),
  value_inr integer,
  verification verification not null default 'verified',
  source_id uuid references card_sources(id)
);

create table card_exclusions (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references credit_cards(id) on delete cascade,
  description text not null,
  mcc_codes text[]
);

-- ───────── history ─────────
create table card_versions (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references credit_cards(id) on delete cascade,
  version integer not null,
  profile jsonb not null,
  created_by uuid,
  created_at timestamptz not null default now(),
  unique (card_id, version)
);

create table card_changes (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references credit_cards(id) on delete cascade,
  effective_date date not null,
  title text not null,
  previous_value text,
  new_value text not null,
  impact change_impact not null,
  verification verification not null,
  upcoming boolean not null default false,
  source_id uuid references card_sources(id),
  created_at timestamptz not null default now()
);
create index card_changes_date_idx on card_changes(effective_date desc);

create table card_source_snapshots (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references card_sources(id) on delete cascade,
  fetched_at timestamptz not null default now(),
  content_sha256 text not null,
  storage_path text,               -- raw HTML/PDF in Supabase Storage
  extracted jsonb
);

-- ───────── tracker, news, recommendations ─────────
create table upcoming_cards (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  bank_id uuid references banks(id),
  status upcoming_status not null,
  announced date,
  profile jsonb not null,
  promoted_card_id uuid references credit_cards(id),
  updated_at timestamptz not null default now()
);

create table card_news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  published date not null,
  card_id uuid references credit_cards(id),
  change_type text,
  source_url text not null,
  verification verification not null,
  status review_status not null default 'pending'
);

create table recommendation_scores (
  id uuid primary key default gen_random_uuid(),
  category_slug text not null,
  card_id uuid not null references credit_cards(id) on delete cascade,
  score numeric(6,2) not null,
  parts jsonb not null,
  net_value integer,
  computed_at timestamptz not null default now()
);

create table user_preferences (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null,
  spend_profile jsonb not null,
  created_at timestamptz not null default now()
);

create table user_comparisons (
  id uuid primary key default gen_random_uuid(),
  card_slugs text[] not null check (array_length(card_slugs, 1) between 2 and 4),
  created_at timestamptz not null default now()
);

create table reported_errors (
  id uuid primary key default gen_random_uuid(),
  card_slug text not null,
  field text not null check (char_length(field) <= 120),
  details text not null check (char_length(details) <= 2000),
  source_url text check (char_length(source_url) <= 500),
  status review_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table ingestion_jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'succeeded', 'failed')),
  stats jsonb,
  error text
);

create table admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role admin_role not null default 'editor',
  created_at timestamptz not null default now()
);

-- ───────── row level security ─────────
alter table banks enable row level security;
alter table card_categories enable row level security;
alter table credit_cards enable row level security;
alter table card_category_map enable row level security;
alter table card_sources enable row level security;
alter table card_fees enable row level security;
alter table card_eligibility enable row level security;
alter table card_rewards enable row level security;
alter table card_benefits enable row level security;
alter table card_exclusions enable row level security;
alter table card_versions enable row level security;
alter table card_changes enable row level security;
alter table card_source_snapshots enable row level security;
alter table upcoming_cards enable row level security;
alter table card_news enable row level security;
alter table recommendation_scores enable row level security;
alter table user_preferences enable row level security;
alter table user_comparisons enable row level security;
alter table reported_errors enable row level security;
alter table ingestion_jobs enable row level security;
alter table admin_users enable row level security;

create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid());
$$;

-- Public (anon) can read published data only.
create policy "public read banks" on banks for select using (true);
create policy "public read categories" on card_categories for select using (true);
create policy "public read cards" on credit_cards for select using (status <> 'draft');
create policy "public read card map" on card_category_map for select using (true);
create policy "public read sources" on card_sources for select using (true);
create policy "public read fees" on card_fees for select using (true);
create policy "public read eligibility" on card_eligibility for select using (true);
create policy "public read rewards" on card_rewards for select using (true);
create policy "public read benefits" on card_benefits for select using (true);
create policy "public read exclusions" on card_exclusions for select using (true);
create policy "public read changes" on card_changes for select using (true);
create policy "public read upcoming" on upcoming_cards for select using (true);
create policy "public read approved news" on card_news for select using (status = 'approved');
create policy "public read scores" on recommendation_scores for select using (true);

-- Admins manage everything. reported_errors is written only by the server (service role bypasses RLS).
create policy "admin all cards" on credit_cards for all using (is_admin()) with check (is_admin());
create policy "admin all sources" on card_sources for all using (is_admin()) with check (is_admin());
create policy "admin all rewards" on card_rewards for all using (is_admin()) with check (is_admin());
create policy "admin all changes" on card_changes for all using (is_admin()) with check (is_admin());
create policy "admin all versions" on card_versions for all using (is_admin()) with check (is_admin());
create policy "admin all upcoming" on upcoming_cards for all using (is_admin()) with check (is_admin());
create policy "admin all news" on card_news for all using (is_admin()) with check (is_admin());
create policy "admin read reports" on reported_errors for select using (is_admin());
create policy "admin update reports" on reported_errors for update using (is_admin());
create policy "admin read jobs" on ingestion_jobs for select using (is_admin());
create policy "admin read snapshots" on card_source_snapshots for select using (is_admin());
create policy "admin read self" on admin_users for select using (user_id = auth.uid());

-- Keep updated_at current
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger credit_cards_touch before update on credit_cards for each row execute function touch_updated_at();
create trigger upcoming_touch before update on upcoming_cards for each row execute function touch_updated_at();
