-- Gamer Place — Core database schema draft
-- STATUS: REVIEW-ONLY. NOT DEPLOYED. Never run against a hosted project without
-- a separately reviewed migration plan and the user's explicit approval.
-- Target: Supabase PostgreSQL. All personal rows are owned by auth.uid().

begin;

create extension if not exists pgcrypto;

-- Public canonical catalog. Only trusted administrators/service workflows should
-- write catalog records; authenticated users may read active entries.
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  release_date date,
  status text not null default 'active'
    check (status in ('active', 'draft', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Private player profile. Public-facing profile fields should be exposed later
-- through a deliberately limited view, not by opening this table.
create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player'
    check (char_length(display_name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 300),
  avatar_path text,
  background_path text,
  privacy text not null default 'private'
    check (privacy in ('private', 'friends', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete restrict,
  platform text not null check (platform in ('xbox', 'playstation', 'pc', 'nintendo', 'other')),
  edition text,
  spoiler_mode text not null default 'spoiler_free'
    check (spoiler_mode in ('spoiler_free', 'chapter_based', 'manual_reveal')),
  added_at timestamptz not null default now(),
  unique (user_id, game_id, platform)
);

create table if not exists public.game_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_game_id uuid not null references public.user_games(id) on delete cascade,
  item_type text not null check (item_type in ('mission', 'achievement', 'collectible', 'activity', 'completion')),
  item_key text not null,
  state text not null default 'unknown'
    check (state in ('unknown', 'in_progress', 'completed')),
  progress numeric(5,2) check (progress between 0 and 100),
  source text not null default 'manual'
    check (source in ('manual', 'screenshot', 'video', 'xbox_provider', 'assistant_confirmed')),
  updated_at timestamptz not null default now(),
  unique (user_id, user_game_id, item_type, item_key)
);

-- Imported files/evidence metadata. Binary media belongs in a private Storage bucket.
create table if not exists public.sync_evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_game_id uuid references public.user_games(id) on delete set null,
  content_fingerprint text not null,
  media_kind text not null check (media_kind in ('image', 'video')),
  storage_path text not null,
  processing_status text not null default 'queued'
    check (processing_status in ('queued', 'processing', 'review', 'confirmed', 'rejected', 'failed')),
  detected_data jsonb not null default '{}'::jsonb,
  confidence numeric(4,3) check (confidence between 0 and 1),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, content_fingerprint)
);

-- Append-only reward ledgers. Balances are derived from entries; clients cannot
-- insert/update/delete ledger rows. Trusted server functions add validated events.
create table if not exists public.xp_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  amount integer not null check (amount > 0),
  reason text not null,
  source_ref uuid,
  created_at timestamptz not null default now(),
  unique (user_id, event_key)
);

create table if not exists public.coin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  amount integer not null check (amount <> 0),
  reason text not null,
  source_ref uuid,
  created_at timestamptz not null default now(),
  unique (user_id, event_key)
);

create index if not exists user_games_user_idx on public.user_games(user_id);
create index if not exists game_progress_owner_game_idx on public.game_progress(user_id, user_game_id);
create index if not exists sync_evidence_owner_created_idx on public.sync_evidence(user_id, created_at desc);
create index if not exists xp_ledger_owner_created_idx on public.xp_ledger(user_id, created_at desc);
create index if not exists coin_ledger_owner_created_idx on public.coin_ledger(user_id, created_at desc);

alter table public.games enable row level security;
alter table public.player_profiles enable row level security;
alter table public.user_games enable row level security;
alter table public.game_progress enable row level security;
alter table public.sync_evidence enable row level security;
alter table public.xp_ledger enable row level security;
alter table public.coin_ledger enable row level security;

-- Catalog: authenticated read only. No client write policy.
drop policy if exists "active games readable by authenticated users" on public.games;
create policy "active games readable by authenticated users"
  on public.games for select to authenticated
  using (status = 'active');

-- Personal profile: owner only.
drop policy if exists "profile owner can read" on public.player_profiles;
create policy "profile owner can read" on public.player_profiles
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "profile owner can insert" on public.player_profiles;
create policy "profile owner can insert" on public.player_profiles
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "profile owner can update" on public.player_profiles;
create policy "profile owner can update" on public.player_profiles
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Each personal table is owner-only. No client delete/ledger-write policies.
drop policy if exists "user owns game library rows" on public.user_games;
create policy "user owns game library rows" on public.user_games
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "user owns progress rows" on public.game_progress;
create policy "user owns progress rows" on public.game_progress
  for all to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.user_games ug
      where ug.id = game_progress.user_game_id
        and ug.user_id = (select auth.uid())
    )
  )
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.user_games ug
      where ug.id = game_progress.user_game_id
        and ug.user_id = (select auth.uid())
    )
  );

drop policy if exists "user owns evidence rows" on public.sync_evidence;
create policy "user owns evidence rows" on public.sync_evidence
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (user_game_id is null or exists (
      select 1 from public.user_games ug
      where ug.id = sync_evidence.user_game_id
        and ug.user_id = (select auth.uid())
    ))
  );

drop policy if exists "user can read own xp ledger" on public.xp_ledger;
create policy "user can read own xp ledger" on public.xp_ledger
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "user can read own coin ledger" on public.coin_ledger;
create policy "user can read own coin ledger" on public.coin_ledger
  for select to authenticated using (user_id = (select auth.uid()));

commit;

-- Review checklist before any deployment:
-- 1. Add server-only functions for ledger inserts and validate event eligibility.
-- 2. Add private Storage bucket policies tied to auth.uid() path ownership.
-- 3. Add updated_at triggers and public-profile projection/view with field allowlist.
-- 4. Test cross-user reads/writes, nested ownership, deletion, and duplicate rewards.
-- 5. Confirm grants, RLS behavior, migration compatibility, and Supabase project target.
