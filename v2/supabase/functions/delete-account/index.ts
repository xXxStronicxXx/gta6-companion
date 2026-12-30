// Supabase Edge Function: delete-account
// Draft only. Do not deploy until APP_ORIGIN, schema cascades, Storage,
// retention requirements and a real end-to-end deletion test are reviewed.
// Required server-side secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, APP_ORIGIN.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (body: unknown, status = 200, origin = "") =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
      "Content-Type": "application/json"
    }
  });

Deno.serve(async (request: Request) => {
  const appOrigin = Deno.env.get("APP_ORIGIN");
  const requestOrigin = request.headers.get("Origin") || "";
  // Fail closed until the exact production/preview origin is configured.
  if (!appOrigin || requestOrigin !== appOrigin) return json({ error: "origin_not_allowed" }, 403);

  if (request.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": appOrigin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin"
    }
  });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, appOrigin);

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "unauthorized" }, 401, appOrigin);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "server_not_configured" }, 503, appOrigin);

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const token = authorization.slice("Bearer ".length);
  const { data: { user }, error: authError } = await admin.auth.getUser(token);
  if (authError || !user) return json({ error: "unauthorized" }, 401, appOrigin);

  let confirmation: unknown;
  try {
    const body = await request.json();
    confirmation = body?.confirmation;
  } catch {
    return json({ error: "invalid_request" }, 400, appOrigin);
  }
  if (confirmation !== "DELETE_MY_ACCOUNT") return json({ error: "confirmation_required" }, 400, appOrigin);

  // The six core tables reference auth.users with ON DELETE CASCADE.
  // No Storage buckets currently form part of this function's deletion contract.
  // Re-check buckets and legal retention obligations immediately before deployment.
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) return json({ error: "delete_failed" }, 500, appOrigin);

  return json({ deleted: true }, 200, appOrigin);
});
