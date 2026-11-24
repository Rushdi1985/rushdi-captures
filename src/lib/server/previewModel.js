// Preview mode (DATA_MODE=fixtures): every model is swapped for an in-memory
// copy seeded with fixtures, so the whole site and dashboard can be explored
// and edited without any database. Data resets when the server restarts.

import { createModel } from "@/lib/server/memoryModel";
import { FIXTURES } from "@/lib/server/fixtures";

const SEEDS = {
  Gallery: () => FIXTURES.galleries,
  Album: () => FIXTURES.albums,
  ImageTable: () => FIXTURES.photos,
  Hero: () => (FIXTURES.hero ? [FIXTURES.hero] : []),
  About: () => (FIXTURES.about ? [FIXTURES.about] : []),
  Stories: () => FIXTURES.stories,
  Settings: () => (FIXTURES.settings ? [FIXTURES.settings] : []),
  Session: () => FIXTURES.sessions,
  Category: () => FIXTURES.categories || [],
  Review: () => FIXTURES.reviews || [],
  Contact: () => FIXTURES.contacts || [],
  Highlight: () => FIXTURES.highlights || [],
  User: () => FIXTURES.users || [],
};

export function previewModel(name, realModel, { beforeSave } = {}) {
  if (process.env.DATA_MODE !== "fixtures") return realModel;
  const g = globalThis;
  g.__rcPreviewStores = g.__rcPreviewStores || {};
  g.__rcPreviewModels = g.__rcPreviewModels || {};
  if (g.__rcPreviewModels[name]) return g.__rcPreviewModels[name];
  if (!g.__rcPreviewStores[name]) g.__rcPreviewStores[name] = [];
  const model = createModel({
    seed: (SEEDS[name] || (() => []))(),
    schema: realModel?.schema,
    beforeSave,
    store: g.__rcPreviewStores[name],
  });
  g.__rcPreviewModels[name] = model;
  return model;
}
