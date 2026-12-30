import { buildCloudSyncPreview } from "./cloud-mapping.js";
import { prepareAndStoreCloudGameIds } from "./cloud-game-id-storage.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Prepares a local-only cloud preview when explicitly invoked by the caller.
 * Persists stable game IDs if needed, but never contacts Supabase or uploads data.
 */
export function prepareLocalCloudPreview(input = {}, storage, createUuid) {
  if (!UUID_RE.test(String(input.userId || ""))) {
    return { valid: false, errors: ["Eine gültige angemeldete Benutzer-ID fehlt."], warnings: [] };
  }
  const games = Array.isArray(input.games) ? input.games : [];
  const mapping = prepareAndStoreCloudGameIds(games, storage, createUuid);
  if (!mapping.valid) return { valid: false, errors: mapping.errors, warnings: [] };

  const preview = buildCloudSyncPreview({
    ...input,
    games,
    gameIdMap: mapping.map
  });
  return {
    ...preview,
    mapping: { added: mapping.added, stored: Boolean(mapping.stored) }
  };
}
