// Small, dependency-free text utilities shared by server and client.

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function truncate(value, max = 160) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.5 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function isSafeHttpUrl(value, { allowRelative = true } = {}) {
  if (!value || typeof value !== "string") return false;
  if (allowRelative && value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Parse a tiny, safe inline-markdown subset into tokens the renderer turns
 * into React elements (never HTML strings):
 *   **bold**, *italic*, [label](https://link)
 */
export function parseInline(text) {
  const source = String(text ?? "");
  const tokens = [];
  const pattern = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(source))) {
    if (match.index > last) tokens.push({ type: "text", value: source.slice(last, match.index) });
    if (match[2]) tokens.push({ type: "bold", value: match[2] });
    else if (match[4]) tokens.push({ type: "italic", value: match[4] });
    else if (match[6]) {
      const href = match[7];
      if (isSafeHttpUrl(href) || href.startsWith("mailto:")) {
        tokens.push({ type: "link", value: match[6], href });
      } else {
        tokens.push({ type: "text", value: match[6] });
      }
    }
    last = pattern.lastIndex;
  }
  if (last < source.length) tokens.push({ type: "text", value: source.slice(last) });
  return tokens;
}

/** Split multi-paragraph text (blank line separated) into paragraphs. */
export function paragraphs(text) {
  return String(text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function plainText(text) {
  return parseInline(text)
    .map((t) => t.value)
    .join("");
}

export function readingMinutes(texts = []) {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
