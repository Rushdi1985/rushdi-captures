// Booking resolution. Ponxia stays the system of record for appointments; this
// site only links to (or embeds) a Ponxia booking page the owner pastes in.
// Documented embed (ponxia.com/docs/embed): free booking pages only, one page
// per container, URL https://app.ponxia.com/u/<account>/<booking-page>.

const PONXIA_HOST = "app.ponxia.com";

export function parsePonxiaUrl(value) {
  if (!value || typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.hostname !== PONXIA_HOST) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] !== "u" || parts.length < 3) return null;
    if (!parts.every((p) => /^[A-Za-z0-9._~-]+$/.test(p))) return null;
    return `https://${PONXIA_HOST}/u/${parts[1]}/${parts[2]}`;
  } catch {
    return null;
  }
}

export function ponxiaEmbedUrl(pageUrl, { maxHeight = 900 } = {}) {
  const base = parsePonxiaUrl(pageUrl);
  if (!base) return null;
  const h = Math.min(2000, Math.max(320, Number(maxHeight) || 900));
  return `${base}?embed=1&maxHeight=${h}`;
}

export function isSafeExternalUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Decide how a visitor books a given session.
 * Returns { mode: 'ponxia-embed' | 'ponxia-link' | 'external' | 'inquiry', url }
 */
export function resolveBooking(session, settings = {}) {
  const inquiryUrl = `/contact?type=session${session?.slug ? `&session=${encodeURIComponent(session.slug)}` : ""}`;
  const bookingOn = settings?.bookingActive !== false; // global switch (default on)
  const booking = session?.booking || {};

  if (bookingOn && booking.mode === "ponxia") {
    const page = parsePonxiaUrl(booking.url);
    if (page) {
      return booking.embed
        ? { mode: "ponxia-embed", url: page, embedUrl: ponxiaEmbedUrl(page) }
        : { mode: "ponxia-link", url: page };
    }
  }
  if (bookingOn && booking.mode === "external" && isSafeExternalUrl(booking.url)) {
    return { mode: "external", url: booking.url.trim() };
  }
  return { mode: "inquiry", url: inquiryUrl };
}

/** Site-wide "Book a session" destination. */
export function globalBookingHref(settings = {}) {
  if (settings?.bookingActive && isSafeExternalUrl(settings?.bookingUrl)) {
    return settings.bookingUrl;
  }
  return "/sessions";
}

/** Free-consultation destination (Ponxia page if configured, else inquiry). */
export function consultationHref(settings = {}) {
  const page = settings?.bookingActive ? parsePonxiaUrl(settings?.consultationUrl) : null;
  return page || "/contact?type=consultation";
}
