import { isSafeHttpUrl } from "@/lib/text";

const BLOCK_TYPES = ["heading", "text", "photo", "photos", "quote"];
const SIZES = ["content", "wide", "full"];

export function sanitizeBlocks(blocks) {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .slice(0, 200)
    .map((b) => {
      const type = BLOCK_TYPES.includes(b?.type) ? b.type : null;
      if (!type) return null;
      const block = { type };
      if (["heading", "text", "quote"].includes(type)) block.text = String(b.text ?? "").slice(0, 10000);
      if (type === "quote") block.attribution = String(b.attribution ?? "").slice(0, 200);
      if (type === "photo") {
        if (!isSafeHttpUrl(b.url)) return null;
        block.url = b.url;
        block.size = SIZES.includes(b.size) ? b.size : "content";
      }
      if (type === "photos") {
        block.urls = (Array.isArray(b.urls) ? b.urls : []).filter((u) => isSafeHttpUrl(u)).slice(0, 12);
        if (!block.urls.length) return null;
        block.size = SIZES.includes(b.size) ? b.size : "wide";
      }
      if (["photo", "photos"].includes(type)) {
        block.caption = String(b.caption ?? "").slice(0, 500);
        block.alt = String(b.alt ?? "").slice(0, 300);
      }
      return block;
    })
    .filter((b) => b && (b.type === "photo" || b.type === "photos" || b.text?.trim()));
}

const EDITABLE = [
  "title", "dek", "coverImage", "section", "status", "relatedSession", "location", "category",
  "description1", "description2", "description3", "featured1", "featured2", "featured3", "homeFeatured",
];

/** Whitelist + normalise a story payload from the editor. */
export function storyPayload(body = {}) {
  const out = {};
  for (const key of EDITABLE) {
    if (Object.prototype.hasOwnProperty.call(body, key)) out[key] = body[key];
  }
  if (typeof out.title === "string") out.title = out.title.trim();
  if (out.section && !["stories", "approach"].includes(out.section)) out.section = "stories";
  if (out.status && !["draft", "published"].includes(out.status)) out.status = "draft";
  if (typeof out.homeFeatured !== "undefined") out.homeFeatured = !!out.homeFeatured;
  if (Object.prototype.hasOwnProperty.call(body, "blocks")) out.blocks = sanitizeBlocks(body.blocks);
  if (Object.prototype.hasOwnProperty.call(body, "otherPhotos") && Array.isArray(body.otherPhotos)) {
    out.otherPhotos = body.otherPhotos.filter((u) => isSafeHttpUrl(u));
  }
  return out;
}

/** A story needs a title and some content (blocks or the legacy opening text). */
export function validateStory(story) {
  const errors = [];
  if (!story.title?.trim()) errors.push("Please give the story a title.");
  const hasBlocks = Array.isArray(story.blocks) && story.blocks.length > 0;
  if (!hasBlocks && !story.description1?.trim()) errors.push("Add at least one paragraph or photo.");
  return errors;
}
