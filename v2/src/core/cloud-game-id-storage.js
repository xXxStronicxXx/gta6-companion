import { buildStableGameIdMap } from "./cloud-game-ids.js";

export const CLOUD_GAME_ID_MAP_KEY = "gamer-place-cloud-game-id-map";

/**
 * Explicitly prepares and persists stable cloud IDs.
 * This function is never called automatically at app startup and performs no network requests.
 * The storage adapter must implement getItem/setItem.
 */
export function prepareAndStoreCloudGameIds(games, storage, createUuid) {
  if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") {
    return { valid: false, errors: ["Der lokale Gerätespeicher ist nicht verfügbar."] };
  }

  let existing = {};
  try {
    const raw = storage.getItem(CLOUD_GAME_ID_MAP_KEY);
    if (raw !== null && raw !== undefined) {
      existing = JSON.parse(raw);
      if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
        return { valid: false, errors: ["Die gespeicherte Cloud-ID-Zuordnung ist beschädigt. Bitte zuerst ein Backup prüfen."] };
      }
    }
  } catch {
    return { valid: false, errors: ["Die gespeicherte Cloud-ID-Zuordnung kann nicht gelesen werden. Es wurde nichts geändert."] };
  }

  const result = buildStableGameIdMap(games, existing, createUuid);
  if (!result.valid) return result;
  if (result.added === 0) return { ...result, stored: false };

  try {
    const serialized = JSON.stringify(result.map);
    storage.setItem(CLOUD_GAME_ID_MAP_KEY, serialized);
    if (storage.getItem(CLOUD_GAME_ID_MAP_KEY) !== serialized) {
      return { valid: false, errors: ["Die Cloud-ID-Zuordnung konnte nicht zuverlässig gespeichert werden."] };
    }
  } catch {
    return { valid: false, errors: ["Die Cloud-ID-Zuordnung konnte nicht gespeichert werden."] };
  }

  return { ...result, stored: true };
}
