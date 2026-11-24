import { isSafeExternalUrl, parsePonxiaUrl } from "@/lib/booking";
import { isSafeHttpUrl, slugify } from "@/lib/text";

const list = (value, max = 30) =>
  (Array.isArray(value) ? value : [])
    .map((v) => String(v ?? "").trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, max);

const money = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};

/** Validate + normalise a session payload from the dashboard. Returns { data, errors }. */
export function sessionPayload(body = {}) {
  const errors = [];
  const name = String(body.name || "").trim().slice(0, 120);
  if (!name) errors.push("Please give the session a name.");
  const coverImage = typeof body.coverImage === "string" && (!body.coverImage || isSafeHttpUrl(body.coverImage)) ? body.coverImage : "";

  const mode = ["inquiry", "ponxia", "external"].includes(body?.booking?.mode) ? body.booking.mode : "inquiry";
  const rawUrl = String(body?.booking?.url || "").trim();
  let url = "";
  if (mode === "ponxia") {
    url = parsePonxiaUrl(rawUrl) || "";
    if (!url) errors.push("Paste the Ponxia booking page link (it starts with https://app.ponxia.com/u/…).");
  } else if (mode === "external") {
    if (!isSafeExternalUrl(rawUrl)) errors.push("The booking link must start with https://");
    else url = rawUrl;
  }

  const extras = (Array.isArray(body.extras) ? body.extras : []).slice(0, 20).map((e, i) => ({
    id: String(e.id || slugify(e.name) || `extra-${i + 1}`).slice(0, 60),
    name: String(e.name || "").trim().slice(0, 120),
    price: money(e.price),
    note: String(e.note || "").slice(0, 300),
    maxQty: Math.max(1, Math.min(10, parseInt(e.maxQty, 10) || 1)),
    checklist: list(e.checklist, 10),
  })).filter((e) => e.name);

  const basePrice = money(body?.estimator?.basePrice);
  const estimatorEnabled = !!body?.estimator?.enabled;
  if (estimatorEnabled && basePrice === null) errors.push("Add a starting price to switch on the estimator.");

  const data = {
    name,
    slug: slugify(body.slug || name),
    coverImage,
    summary: String(body.summary || "").trim().slice(0, 300),
    description: String(body.description || "").slice(0, 6000),
    priceLabel: String(body.priceLabel || "").trim().slice(0, 80),
    duration: String(body.duration || "").trim().slice(0, 80),
    includes: list(body.includes),
    preparation: list(body.preparation),
    extras,
    estimator: { enabled: estimatorEnabled, basePrice, currency: "CAD" },
    booking: { mode, url, embed: body?.booking?.embed !== false },
    relatedCategory: String(body.relatedCategory || "").slice(0, 80),
    relatedArticle: String(body.relatedArticle || "").slice(0, 120),
    visible: body.visible !== false,
    showOnHome: !!body.showOnHome,
  };
  if (Number.isFinite(body.order)) data.order = body.order;
  return { data, errors };
}
