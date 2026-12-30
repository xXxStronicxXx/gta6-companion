/**
 * Personal gaming-history helpers.
 * Events are local demo records for now; server validation and sync provenance
 * must be added before production use.
 */

const ALLOWED_TYPES = new Set([
  "game-added", "game-status", "objective-completed", "achievement-unlocked",
  "collectible-found", "note", "manual-sync-confirmed", "level-up", "prestige"
]);
const ALLOWED_SOURCES = new Set(["manual", "screenshot", "video", "xbox"]);

export function createHistoryEvent(input, id = `history-${Date.now()}`) {
  const title = String(input?.title || "").trim();
  const type = String(input?.type || "");
  const source = String(input?.source || "manual");
  const occurredAt = input?.occurredAt || new Date().toISOString();
  const gameId = input?.gameId == null ? null : String(input.gameId);
  const dedupeKey = input?.dedupeKey == null ? null : String(input.dedupeKey).trim();

  if (!title || title.length > 160) return { valid: false, reason: "title" };
  if (!ALLOWED_TYPES.has(type)) return { valid: false, reason: "type" };
  if (!ALLOWED_SOURCES.has(source)) return { valid: false, reason: "source" };
  if (!Number.isFinite(Date.parse(occurredAt))) return { valid: false, reason: "date" };
  if (dedupeKey && dedupeKey.length > 180) return { valid: false, reason: "dedupe-key" };

  return {
    valid: true,
    value: {
      id, title, type, source, occurredAt: new Date(occurredAt).toISOString(),
      gameId, dedupeKey: dedupeKey || null,
      details: String(input?.details || "").trim().slice(0, 1000)
    }
  };
}

export function addHistoryEvent(events, input, id) {
  const current = Array.isArray(events) ? events : [];
  const result = createHistoryEvent(input, id);
  if (!result.valid) return { added: false, events: current, reason: result.reason };
  const event = result.value;
  const duplicate = current.some(item =>
    item?.id === event.id ||
    (event.dedupeKey && item?.dedupeKey === event.dedupeKey)
  );
  if (duplicate) return { added: false, events: current, reason: "duplicate" };
  return { added: true, events: [...current, event].sort((a, b) =>
    Date.parse(b.occurredAt) - Date.parse(a.occurredAt)
  ), reason: null };
}

export function filterHistoryEvents(events, filters = {}) {
  if (!Array.isArray(events)) return [];
  const type = String(filters.type || "");
  const gameId = String(filters.gameId || "");
  const source = String(filters.source || "");
  const query = String(filters.query || "").trim().toLocaleLowerCase();
  return events.filter(event =>
    event && typeof event === "object" &&
    typeof event.title === "string" && event.title.trim().length > 0 &&
    ALLOWED_TYPES.has(event.type) && ALLOWED_SOURCES.has(event.source) &&
    typeof event.occurredAt === "string" && Number.isFinite(Date.parse(event.occurredAt)) &&
    (!type || event.type === type) &&
    (!gameId || event.gameId === gameId) &&
    (!source || event.source === source) &&
    (!query || [event.title, event.details].some(value =>
      String(value || "").toLocaleLowerCase().includes(query)
    ))
  );
}
