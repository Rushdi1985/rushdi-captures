import { describe, it, expect } from "vitest";
import { cldUrl, cldSrcSet, parsePublicId, isCloudinaryUrl } from "@/lib/images";
import { escapeHtml, parseInline, slugify, truncate } from "@/lib/text";
import { isMockGallery, isMockImage, isMockStory, isPlaceholderUrl } from "@/lib/placeholder";
import { computeEstimate, estimatorEnabled, formatMoney } from "@/lib/estimate";
import { parsePonxiaUrl, ponxiaEmbedUrl, resolveBooking, consultationHref } from "@/lib/booking";
import { validateInquiry } from "@/lib/inquiry";
import { normaliseCategorySlug, resolveCategories, DEFAULT_CATEGORIES } from "@/lib/categories";
import { resolveText, sanitizeText, DEFAULT_TAGLINE } from "@/lib/siteText";

const URL1 = "https://res.cloudinary.com/demo/image/upload/v1714096812/folder/sub/name.jpg";

describe("images", () => {
  it("builds responsive Cloudinary URLs and never serves the original", () => {
    expect(cldUrl(URL1, { width: 640 })).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_640,c_limit/v1714096812/folder/sub/name.jpg"
    );
    const already = "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_3840/v1/x.jpg";
    expect(cldUrl(already, { width: 400 })).toContain("/upload/f_auto,q_auto,w_400,c_limit/v1/x.jpg");
    expect(cldSrcSet(URL1, [360, 720]).split(", ")).toHaveLength(2);
    expect(cldUrl("/dev-uploads/a.jpg", { width: 300 })).toBe("/dev-uploads/a.jpg");
  });
  it("parses public ids including folders (fixes the old last-segment parser)", () => {
    expect(parsePublicId(URL1)).toBe("folder/sub/name");
    expect(parsePublicId("https://res.cloudinary.com/demo/image/upload/f_auto/v2/a.png")).toBe("a");
    expect(isCloudinaryUrl("https://picsum.photos/seed/x/1/1")).toBe(false);
  });
});

describe("text", () => {
  it("escapes HTML", () => {
    expect(escapeHtml(`<img src=x onerror="a">&'`)).toBe("&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;");
  });
  it("parses safe inline markdown and drops unsafe links", () => {
    const t = parseInline("Hi **bold** *it* [ok](/x) [bad](javascript:alert(1))");
    expect(t.map((x) => x.type).slice(0, 6)).toEqual(["text", "bold", "text", "italic", "text", "link"]);
    const links = t.filter((x) => x.type === "link");
    expect(links).toHaveLength(1);
    expect(links[0].href).toBe("/x");
    expect(t.some((x) => String(x.href || "").startsWith("javascript"))).toBe(false);
  });
  it("slugifies and truncates", () => {
    expect(slugify("Portraits & Families — Ottawa")).toBe("portraits-and-families-ottawa");
    expect(truncate("one two three four five", 12)).toBe("one two…");
  });
});

describe("placeholder detection", () => {
  it("flags seed data and picsum images", () => {
    expect(isPlaceholderUrl("https://picsum.photos/seed/p1/1200/800")).toBe(true);
    expect(isMockGallery({ description: "x [MOCK]" })).toBe(true);
    expect(isMockGallery({ title: "Real", description: "Real" })).toBe(false);
    expect(isMockImage({ title: "[MOCK]", image: "https://res.cloudinary.com/a/image/upload/x.jpg" })).toBe(true);
    expect(isMockStory({ location: "Ottawa, ON [MOCK]" })).toBe(true);
  });
});

describe("estimator", () => {
  const session = {
    name: "Test",
    preparation: ["Base prep"],
    estimator: { enabled: true, basePrice: 100, currency: "CAD" },
    extras: [
      { id: "a", name: "A", price: 25, checklist: ["From A"] },
      { id: "b", name: "B", price: 10, maxQty: 5 },
      { id: "c", name: "C", price: null },
    ],
  };
  it("calculates totals from configured prices only", () => {
    const e = computeEstimate(session, { a: true, b: 3, c: true });
    expect(e.available).toBe(true);
    expect(e.total).toBe(155);
    expect(e.items.map((i) => i.label)).toEqual(["Test", "A", "B × 3", "C"]);
    expect(e.checklist).toEqual(["Base prep", "From A"]);
  });
  it("clamps quantities and is unavailable without a configured price", () => {
    expect(computeEstimate(session, { b: 99 }).total).toBe(150);
    expect(estimatorEnabled({ estimator: { enabled: true, basePrice: null } })).toBe(false);
    expect(computeEstimate({ name: "x", estimator: { enabled: true } }, {}).available).toBe(false);
  });
  it("formats CAD", () => {
    expect(formatMoney(150, "CAD")).toMatch(/150/);
  });
});

describe("booking", () => {
  it("accepts only documented Ponxia booking-page URLs", () => {
    expect(parsePonxiaUrl("https://app.ponxia.com/u/rushdi/maternity?x=1")).toBe("https://app.ponxia.com/u/rushdi/maternity");
    expect(parsePonxiaUrl("http://app.ponxia.com/u/a/b")).toBeNull();
    expect(parsePonxiaUrl("https://evil.com/u/a/b")).toBeNull();
    expect(parsePonxiaUrl("https://app.ponxia.com/dashboard")).toBeNull();
    expect(ponxiaEmbedUrl("https://app.ponxia.com/u/a/b", { maxHeight: 5000 })).toBe("https://app.ponxia.com/u/a/b?embed=1&maxHeight=2000");
  });
  it("falls back to the inquiry form when booking is off or not configured", () => {
    const s = { slug: "maternity", booking: { mode: "ponxia", url: "https://app.ponxia.com/u/a/b", embed: true } };
    expect(resolveBooking(s, { bookingActive: true }).mode).toBe("ponxia-embed");
    expect(resolveBooking(s, { bookingActive: false }).mode).toBe("inquiry");
    expect(resolveBooking({ slug: "x", booking: { mode: "ponxia", url: "https://bad.example" } }, {}).mode).toBe("inquiry");
    expect(resolveBooking({ slug: "x", booking: { mode: "external", url: "javascript:alert(1)" } }, {}).url).toBe("/contact?type=session&session=x");
    expect(consultationHref({ bookingActive: false, consultationUrl: "https://app.ponxia.com/u/a/c" })).toBe("/contact?type=consultation");
  });
});

describe("inquiry validation", () => {
  it("requires name, email and message and blocks header injection", () => {
    expect(validateInquiry({}).ok).toBe(false);
    const ok = validateInquiry({ name: "Ann", email: "ANN@example.com", message: "Hello" });
    expect(ok.ok).toBe(true);
    expect(ok.value.email).toBe("ann@example.com");
    expect(validateInquiry({ name: "A\nBcc: x@y.z", email: "a@b.co", message: "m" }).errors.name).toBeTruthy();
    expect(validateInquiry({ name: "A", email: "not-an-email", message: "m" }).errors.email).toBeTruthy();
  });
});

describe("categories and text", () => {
  it("maps legacy slugs so no gallery disappears", () => {
    expect(normaliseCategorySlug("landscape")).toBe("nature-documentary");
    expect(normaliseCategorySlug("documentary")).toBe("nature-documentary");
    expect(normaliseCategorySlug(undefined)).toBe("other");
    expect(resolveCategories([]).map((c) => c.slug)).toEqual(DEFAULT_CATEGORIES.map((c) => c.slug));
    expect(DEFAULT_CATEGORIES.map((c) => c.name)).toEqual(
      expect.arrayContaining(["Portraits & Families", "Events & Concert", "Nature & Documentary", "Maternity & Newborn", "Strangers"])
    );
  });
  it("merges editable text over defaults and strips unknown keys", () => {
    const t = resolveText({ home: { ctaTitle: "Custom" } });
    expect(t.home.ctaTitle).toBe("Custom");
    expect(t.home.ctaButton).toBeTruthy();
    expect(sanitizeText({ home: { ctaTitle: "x", evil: "y" } }).home).toEqual({ ctaTitle: "x" });
    expect(DEFAULT_TAGLINE).toMatch(/^Preserving the fleeting/);
  });
});
