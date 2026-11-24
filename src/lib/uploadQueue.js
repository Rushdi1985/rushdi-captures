// Upload queue core — framework-free so it can be unit-tested.
//
// Fixes the audited upload defects (REL-02):
//  - every drop is APPENDED (earlier batches are never lost);
//  - each file is saved to the database right after it reaches Cloudinary,
//    so one failure never orphans the others;
//  - oversized files are reported (or resized first) instead of silently dropped;
//  - failed files keep their state and can be retried individually.

export const STATUS = {
  queued: "queued",
  preparing: "preparing",
  uploading: "uploading",
  saving: "saving",
  done: "done",
  failed: "failed",
};

let seq = 0;
export function createItem(file) {
  seq += 1;
  return {
    key: `u${Date.now().toString(36)}${seq}`,
    file,
    name: file?.name || "photo",
    size: file?.size || 0,
    status: STATUS.queued,
    progress: 0,
    error: "",
    note: "",
    result: null,
  };
}

/** Append new files to the queue (dedupe identical files still pending). */
export function addFiles(items, files) {
  const pending = new Set(
    items.filter((i) => i.status !== STATUS.done).map((i) => `${i.name}:${i.size}:${i.file?.lastModified}`)
  );
  const fresh = [];
  for (const file of files || []) {
    const id = `${file.name}:${file.size}:${file.lastModified}`;
    if (pending.has(id)) continue;
    pending.add(id);
    fresh.push(createItem(file));
  }
  return [...items, ...fresh];
}

export function update(items, key, patch) {
  return items.map((i) => (i.key === key ? { ...i, ...patch } : i));
}

export function summary(items) {
  const count = (s) => items.filter((i) => i.status === s).length;
  const active = items.filter((i) => [STATUS.queued, STATUS.preparing, STATUS.uploading, STATUS.saving].includes(i.status)).length;
  return { total: items.length, done: count(STATUS.done), failed: count(STATUS.failed), active };
}

export function friendlyError(err) {
  const msg = String(err?.message || err || "");
  if (/too large|file size|413/i.test(msg)) return "File is too large for the upload service.";
  if (/network|fetch|Failed to fetch/i.test(msg)) return "Connection problem — check your internet and retry.";
  if (/401|sign in/i.test(msg)) return "Your session expired — sign in again, then retry.";
  return msg.slice(0, 160) || "Upload failed.";
}

/**
 * Process every queued item with limited concurrency.
 * @param {object} deps { getItems, setItem(key, patch), prepare(file) -> {file, note}, upload(file, onProgress) -> asset, save(asset) -> record, concurrency }
 */
export async function runQueue({ getItems, setItem, prepare, upload, save, concurrency = 3 }) {
  const take = () => getItems().find((i) => i.status === STATUS.queued);
  const worker = async () => {
    for (let item = take(); item; item = take()) {
      setItem(item.key, { status: STATUS.preparing, error: "" });
      try {
        const prepared = prepare ? await prepare(item.file) : { file: item.file };
        if (prepared?.note) setItem(item.key, { note: prepared.note });
        setItem(item.key, { status: STATUS.uploading, progress: 0 });
        const asset = await upload(prepared.file, (p) => setItem(item.key, { progress: p }));
        setItem(item.key, { status: STATUS.saving, progress: 1 });
        const record = await save(asset);
        setItem(item.key, { status: STATUS.done, result: record || asset });
      } catch (err) {
        setItem(item.key, { status: STATUS.failed, error: friendlyError(err) });
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
}

/** Mark failed items as queued again so runQueue picks them up. */
export function retryFailed(items, key) {
  return items.map((i) =>
    i.status === STATUS.failed && (!key || i.key === key) ? { ...i, status: STATUS.queued, error: "", progress: 0 } : i
  );
}

export const MAX_UPLOAD_MB = Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_MB || 10);
export const MAX_DIMENSION = 4096;

export function needsResize(file, maxMb = MAX_UPLOAD_MB) {
  return !!file && file.size > maxMb * 1024 * 1024;
}
