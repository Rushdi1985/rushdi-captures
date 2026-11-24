import { revalidatePath, revalidateTag } from "next/cache";

const TAGS = ["gallery", "album", "imageTable", "hero", "home-highlights", "home-reviews", "story", "about", "settings", "categories", "sessions", "homepage"];

/**
 * Public pages read the database directly on every request, so they are always
 * current. This clears the Data Cache used by the dashboard's fetch helpers and
 * any cached route output, so the owner sees his change immediately everywhere.
 */
export function revalidateContent() {
  for (const tag of TAGS) {
    try {
      revalidateTag(tag);
    } catch {
      /* outside a request (tests) */
    }
  }
  try {
    revalidatePath("/", "layout");
  } catch {
    /* outside a request (tests) */
  }
}
