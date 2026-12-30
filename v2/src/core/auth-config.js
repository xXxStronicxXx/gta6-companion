// Public Supabase client configuration for Gamer Place.
// The publishable key is intentionally browser-visible and is protected by RLS.
// Never place a service-role or secret key in this file.
export const SUPABASE_URL = "https://zuokihbjvztlbjzubkto.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_BcJCsPOSoDgkp-nZpCBZ8Q_tRZwptNb";
export const AUTH_CONFIGURED = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY.startsWith("sb_publishable_")
);
