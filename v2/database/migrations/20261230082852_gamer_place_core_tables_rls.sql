-- Applied to Supabase project zuokihbjvztlbjzubkto on 2026-12-30.
-- Owner-scoped Gamer Place foundation. No local user data is migrated here.
begin;
create extension if not exists pgcrypto;
create table public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player' check (char_length(display_name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 300),
  profile_data jsonb not null default '{}'::jsonb check (jsonb_typeof(profile_data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.user_games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_name text not null check (char_length(game_name) between 1 and 120),
  platform text not null check (char_length(platform) between 1 and 40),
  game_data jsonb not null default '{}'::jsonb check (jsonb_typeof(game_data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, game_name, platform)
);
create table public.game_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_game_id uuid not null,
  item_type text not null check (item_type in ('mission','achievement','collectible','activity','objective','completion')),
  item_key text not null check (char_length(item_key) between 1 and 180),
  state text not null default 'unknown' check (state in ('unknown','in_progress','completed')),
  progress numeric(5,2) check (progress between 0 and 100),
  source text not null default 'manual' check (source in ('manual','screenshot','video','assistant_confirmed')),
  updated_at timestamptz not null default now(),
  constraint game_progress_owner_fk foreign key (user_game_id, user_id)
    references public.user_games(id, user_id) on delete cascade,
  unique (user_id, user_game_id, item_type, item_key)
);
create table public.game_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_game_id uuid,
  event_type text not null check (event_type in ('game-added','game-status','objective-completed','achievement-unlocked','collectible-found','note','manual-sync-confirmed','level-up','prestige')),
  title text not null check (char_length(title) between 1 and 160),
  details text not null default '' check (char_length(details) <= 1000),
  source text not null default 'manual' check (source in ('manual','screenshot','video','xbox')),
  occurred_at timestamptz not null default now(),
  dedupe_key text check (dedupe_key is null or char_length(dedupe_key) <= 180),
  created_at timestamptz not null default now(),
  constraint game_history_owner_fk foreign key (user_game_id, user_id)
    references public.user_games(id, user_id) on delete set null (user_game_id)
);
create unique index game_history_owner_dedupe_idx on public.game_history(user_id, dedupe_key) where dedupe_key is not null;
create table public.xp_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (char_length(event_key) between 1 and 180),
  amount integer not null check (amount > 0),
  reason text not null check (char_length(reason) between 1 and 180),
  created_at timestamptz not null default now(),
  unique (user_id, event_key)
);
create table public.coin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (char_length(event_key) between 1 and 180),
  amount integer not null check (amount <> 0),
  reason text not null check (char_length(reason) between 1 and 180),
  created_at timestamptz not null default now(),
  unique (user_id, event_key)
);
create index user_games_user_updated_idx on public.user_games(user_id, updated_at desc);
create index game_progress_owner_game_idx on public.game_progress(user_id, user_game_id);
create index game_progress_game_owner_fk_idx on public.game_progress(user_game_id, user_id);
create index game_history_owner_time_idx on public.game_history(user_id, occurred_at desc);
create index game_history_game_owner_fk_idx on public.game_history(user_game_id, user_id);
create index xp_ledger_owner_time_idx on public.xp_ledger(user_id, created_at desc);
create index coin_ledger_owner_time_idx on public.coin_ledger(user_id, created_at desc);
alter table public.player_profiles enable row level security;
alter table public.user_games enable row level security;
alter table public.game_progress enable row level security;
alter table public.game_history enable row level security;
alter table public.xp_ledger enable row level security;
alter table public.coin_ledger enable row level security;
revoke all on public.player_profiles, public.user_games, public.game_progress, public.game_history, public.xp_ledger, public.coin_ledger from anon, authenticated;
grant select, insert, update, delete on public.player_profiles, public.user_games, public.game_progress, public.game_history to authenticated;
grant select on public.xp_ledger, public.coin_ledger to authenticated;
create policy "profile owner access" on public.player_profiles for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "game library owner access" on public.user_games for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "progress owner access" on public.game_progress for all to authenticated
  using (user_id = (select auth.uid()) and exists (select 1 from public.user_games ug where ug.id = game_progress.user_game_id and ug.user_id = (select auth.uid())))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.user_games ug where ug.id = game_progress.user_game_id and ug.user_id = (select auth.uid())));
create policy "history owner access" on public.game_history for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (user_game_id is null or exists (select 1 from public.user_games ug where ug.id = game_history.user_game_id and ug.user_id = (select auth.uid()))));
create policy "read own xp ledger" on public.xp_ledger for select to authenticated using (user_id = (select auth.uid()));
create policy "read own coin ledger" on public.coin_ledger for select to authenticated using (user_id = (select auth.uid()));
commit;
