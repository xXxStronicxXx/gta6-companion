// Public Supabase client configuration for Gamer Place.
// Fill these two values only after the project owner approves the target project.
// The anon/publishable key is intended for browser use; NEVER put a service-role key here.
export const SUPABASE_URL = "";
export const SUPABASE_ANON_KEY = "";
export const AUTH_CONFIGURED = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes("YOUR_PROJECT") &&
  !SUPABASE_ANON_KEY.includes("YOUR_ANON_KEY")
);
