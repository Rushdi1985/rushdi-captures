// Deprecated: automatic deletion as a side effect of editing content caused
// real photos to disappear (see docs/photography-site-audit, Issue 1g).
// Permanent deletion now lives only in src/lib/server/cloudinaryAdmin.js and is
// reachable solely through the Photo library's explicit, usage-checked action.
export async function deleteFromCloudinary() {
  return { skipped: true, reason: "automatic deletion disabled" };
}
