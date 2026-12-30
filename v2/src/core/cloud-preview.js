import { buildCloudSyncPreview } from "./cloud-mapping.js";
import { prepareAndStoreCloudGameIds } from "./cloud-game-id-storage.js";

/**
 * Prepares a local-only cloud preview when explicitly invoked by the caller.
 * Persists stable game IDs if needed, but never contacts Supabase or uploads data.
 */
export function prepareLocalCloudPreview(input = {}, storage, createUuid) {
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
