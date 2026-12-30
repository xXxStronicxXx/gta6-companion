-- Applied to Supabase project zuokihbjvztlbjzubkto on 2026-12-30.
-- Cover composite foreign keys used to enforce game ownership.
create index game_progress_game_owner_fk_idx on public.game_progress(user_game_id, user_id);
create index game_history_game_owner_fk_idx on public.game_history(user_game_id, user_id);
