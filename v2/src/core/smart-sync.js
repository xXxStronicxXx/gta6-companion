const MAX_ITEMS = 30;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime"]);

export function createScanBatch(id = `scan-${Date.now()}`) {
  return { id, createdAt: new Date().toISOString(), status: "collecting", items: [] };
}

export function addScanFiles(batch, files) {
  const current = batch && Array.isArray(batch.items) ? batch : createScanBatch();
  const next = [...current.items];
  const rejected = [];
  const seen = new Set(next.map(item => item.fingerprint));
  for (const file of Array.from(files || [])) {
    if (next.length >= MAX_ITEMS) { rejected.push({ name: file?.name || "Datei", reason: "limit" }); continue; }
    if (!file || !ALLOWED_TYPES.has(file.type)) { rejected.push({ name: file?.name || "Datei", reason: "type" }); continue; }
    if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_FILE_BYTES) { rejected.push({ name: file.name, reason: "size" }); continue; }
    const fingerprint = [file.name, file.size, file.type, file.lastModified || 0].join(":").toLowerCase();
    if (seen.has(fingerprint)) { rejected.push({ name: file.name, reason: "duplicate" }); continue; }
    seen.add(fingerprint);
    let sequence = next.length + 1;
    while (next.some(item => item.id === `scan-item-${sequence}`)) sequence += 1;
    next.push({ id: `scan-item-${sequence}`, fingerprint, name: String(file.name).slice(0, 180), type: file.type, size: file.size, status: "pending", detected: null });
  }
  return { batch: { ...current, items: next }, added: next.length - current.items.length, rejected };
}

export function setScanDetection(batch, itemId, detection) {
  if (!batch || !Array.isArray(batch.items) || !batch.items.some(item => item.id === itemId)) return batch;
  const allowed = detection && typeof detection === "object" ? detection : {};
  const confidence = Number(allowed.confidence);
  return { ...batch, items: batch.items.map(item => item.id === itemId ? {
    ...item, status: "review", detected: {
      gameName: String(allowed.gameName || "").trim().slice(0, 100),
      summary: String(allowed.summary || "").trim().slice(0, 300),
      confidence: Number.isFinite(confidence) ? Math.min(1, Math.max(0, confidence)) : 0
    }
  } : item) };
}

export function getScanBatchSummary(batch) {
  const items = Array.isArray(batch?.items) ? batch.items : [];
  return { total: items.length, pending: items.filter(item => item.status === "pending").length, review: items.filter(item => item.status === "review").length, confirmed: items.filter(item => item.status === "confirmed").length };
}

export function removeScanItem(batch, itemId) {
  if (!batch || !Array.isArray(batch.items)) return batch;
  return { ...batch, items: batch.items.filter(item => item.id !== itemId) };
}

export function clearScanBatch(batch) {
  if (!batch || typeof batch !== "object") return createScanBatch();
  return { ...batch, status: "collecting", items: [] };
}

export function normalizeScanBatch(input) {
  if (!input || typeof input !== "object" || !Array.isArray(input.items)) return createScanBatch();
  const items = input.items.slice(0, MAX_ITEMS).filter(item =>
    item && typeof item.id === "string" && typeof item.name === "string" &&
    typeof item.fingerprint === "string" && ALLOWED_TYPES.has(item.type) &&
    Number.isFinite(item.size) && item.size > 0 && item.size <= MAX_FILE_BYTES &&
    ["pending", "review"].includes(item.status)
  ).map(item => ({
    id: item.id.slice(0, 80), name: item.name.slice(0, 180), fingerprint: item.fingerprint.slice(0, 500),
    type: item.type, size: item.size, status: item.status,
    detected: item.status === "review" && item.detected && typeof item.detected === "object" ? {
      gameName: String(item.detected.gameName || "").slice(0, 100),
      summary: String(item.detected.summary || "").slice(0, 300),
      confidence: Number.isFinite(Number(item.detected.confidence)) ? Math.min(1, Math.max(0, Number(item.detected.confidence))) : 0
    } : null
  }));
  return {
    id: typeof input.id === "string" ? input.id.slice(0, 100) : "scan-restored",
    createdAt: typeof input.createdAt === "string" && Number.isFinite(Date.parse(input.createdAt)) ? input.createdAt : new Date().toISOString(),
    status: "collecting", items
  };
}