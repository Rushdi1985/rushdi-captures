// Detects sample / seed content so it can never be featured publicly.
// Nothing is deleted: placeholder records simply become ineligible for the
// public site and are labelled "Sample data" in the dashboard.
// See docs/photography-site-redesign/IMPLEMENTATION_PROGRESS.md (cleanup procedure).

const PLACEHOLDER_HOSTS = [
  "picsum.photos",
  "placehold.co",
  "via.placeholder.com",
  "placeimg.com",
  "loremflickr.com",
  "source.unsplash.com",
];

export const MOCK_TAG = "[MOCK]";

export function isPlaceholderUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const { hostname } = new URL(url);
    return PLACEHOLDER_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

const hasTag = (value) =>
  typeof value === "string" && value.includes(MOCK_TAG);

export function isMockGallery(gallery) {
  if (!gallery) return false;
  return (
    hasTag(gallery.description) ||
    hasTag(gallery.title) ||
    isPlaceholderUrl(gallery.coverImage)
  );
}

export function isMockAlbum(album) {
  if (!album) return false;
  return hasTag(album.description) || hasTag(album.title);
}

export function isMockImage(image) {
  if (!image) return false;
  return hasTag(image.title) || isPlaceholderUrl(image.image || image.url);
}

export function isMockStory(story) {
  if (!story) return false;
  return (
    hasTag(story.location) ||
    hasTag(story.title) ||
    isPlaceholderUrl(story.featured1) ||
    isPlaceholderUrl(story.coverImage)
  );
}

/** Returns the URL only if it is safe to show publicly (not a placeholder). */
export function publicUrl(url) {
  return url && !isPlaceholderUrl(url) ? url : "";
}
