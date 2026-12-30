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
    const fingerprint = [file.name, file.size, file.type, file.lastModified || 0].join(":").toLocaleLowerCase();
    if (seen.has(fingerprint)) { rejected.push({ name: file.name, reason: "duplicate" }); continue; }
    seen.add(fingerprint);
    next.push({ id: `scan-item-${next.length + 1}`, fingerprint, name: String(file.name).slice(0, 180), type: file.type, size: file.size, status: "pending", detected: null });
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
