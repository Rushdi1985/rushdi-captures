// Cloudinary URL helpers. Originals are never sent to visitors: every public
// image request asks Cloudinary for an appropriately sized, auto-format
// (WebP/AVIF), auto-quality derivative.

const UPLOAD_SEGMENT = "/upload/";

export function isCloudinaryUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const { hostname } = new URL(url);
    return hostname === "res.cloudinary.com" && url.includes(UPLOAD_SEGMENT);
  } catch {
    return false;
  }
}

/**
 * Build a transformed Cloudinary URL. Non-Cloudinary URLs are returned
 * unchanged (e.g. local dev uploads under /dev-uploads).
 */
export function cldUrl(url, { width, height, quality = "auto", crop } = {}) {
  if (!isCloudinaryUrl(url)) return url || "";
  const [base, rest] = url.split(UPLOAD_SEGMENT);
  // Drop any transformation already present (segments before the version or
  // public id that contain "_" parameters, e.g. "f_auto,q_auto,w_640").
  const parts = rest.split("/");
  while (parts.length > 1 && /^[a-z]{1,3}_[^/]+(,[a-z]{1,3}_[^/]+)*$/.test(parts[0])) {
    parts.shift();
  }
  const t = ["f_auto", `q_${quality}`];
  if (width) t.push(`w_${Math.round(width)}`);
  if (height) t.push(`h_${Math.round(height)}`);
  if (crop) t.push(`c_${crop}`);
  else if (width && !height) t.push("c_limit");
  return `${base}${UPLOAD_SEGMENT}${t.join(",")}/${parts.join("/")}`;
}

export const DEFAULT_WIDTHS = [360, 540, 720, 960, 1280, 1600, 2048];

export function cldSrcSet(url, widths = DEFAULT_WIDTHS) {
  if (!isCloudinaryUrl(url)) return undefined;
  return widths.map((w) => `${cldUrl(url, { width: w })} ${w}w`).join(", ");
}

/**
 * Extract the Cloudinary public_id (including folders) from a delivery URL.
 * https://res.cloudinary.com/<cloud>/image/upload/v123/folder/name.jpg -> folder/name
 */
export function parsePublicId(url) {
  if (!isCloudinaryUrl(url)) return null;
  const rest = url.split(UPLOAD_SEGMENT)[1] || "";
  const parts = rest.split("?")[0].split("/");
  while (parts.length > 1 && /^[a-z]{1,3}_[^/]+(,[a-z]{1,3}_[^/]+)*$/.test(parts[0])) {
    parts.shift();
  }
  if (parts.length > 1 && /^v\d+$/.test(parts[0])) parts.shift();
  const joined = parts.join("/");
  return joined.replace(/\.[a-z0-9]+$/i, "") || null;
}

export function cloudNameFromUrl(url) {
  if (!isCloudinaryUrl(url)) return null;
  const path = new URL(url).pathname.split("/").filter(Boolean);
  return path[0] || null;
}

/** Aspect ratio helper with a safe default for legacy photos without dimensions. */
export function ratioOf(photo, fallback = 4 / 5) {
  const w = Number(photo?.width);
  const h = Number(photo?.height);
  if (w > 0 && h > 0) return w / h;
  return fallback;
}
