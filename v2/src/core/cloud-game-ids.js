/**
 * Creates a non-destructive local-ID -> Supabase UUID mapping.
 * The caller is responsible for persisting the returned map atomically.
 * No storage or network access occurs in this module.
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function buildStableGameIdMap(games, existingMap = {}, createUuid = () => globalThis.crypto.randomUUID()) {
  const source = Array.isArray(games) ? games : [];
  const previous = existingMap && typeof existingMap === "object" && !Array.isArray(existingMap)
    ? existingMap
    : {};
  const next = {};
  const used = new Set();

  for (const [localId, cloudIdValue] of Object.entries(previous)) {
    const cloudId = String(cloudIdValue || "");
    if (!localId || !UUID_RE.test(cloudId) || used.has(cloudId.toLowerCase())) {
      return { valid: false, errors: ["Die gespeicherte Cloud-ID-Zuordnung ist ungültig oder enthält doppelte UUIDs."] };
    }
    next[localId] = cloudId;
    used.add(cloudId.toLowerCase());
  }

  for (const game of source) {
    const localId = String(game?.id ?? "");
    if (!localId) return { valid: false, errors: ["Ein lokales Spiel besitzt keine gültige ID."] };
    if (next[localId]) continue;
    let cloudId = "";
    try { cloudId = String(createUuid() || ""); } catch { /* handled below */ }
    if (!UUID_RE.test(cloudId) || used.has(cloudId.toLowerCase())) {
      return { valid: false, errors: ["Für ein Spiel konnte keine eindeutige Cloud-UUID erzeugt werden."] };
    }
    next[localId] = cloudId;
    used.add(cloudId.toLowerCase());
  }

  return { valid: true, map: next, added: Object.keys(next).filter(key => !Object.prototype.hasOwnProperty.call(previous, key)).length };
}
