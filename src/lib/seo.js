// SEO helpers. Only the production host is ever indexable: previews, staging
// and localhost get noindex + their canonical always points to production.

import { cldUrl } from "@/lib/images";
import { plainText, truncate } from "@/lib/text";

const DEFAULT_SITE = "https://www.rushdicaptures.com";

export function siteUrl() {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE).trim().replace(/\/+$/, "");
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.hostname === "localhost" ? u.origin : DEFAULT_SITE;
  } catch {
    return DEFAULT_SITE;
  }
}

export function canonicalHost() {
  return new URL(siteUrl()).host;
}

/** True only when the request host is the configured production host. */
export function isIndexableHost(host) {
  if (!host) return false;
  if (process.env.ALLOW_INDEXING === "false") return false;
  const h = host.toLowerCase().split(":")[0];
  const canonical = canonicalHost().toLowerCase();
  if (/(^|\.)localhost$|^127\.|\.vercel\.app$|staging|preview/.test(h)) return false;
  return h === canonical;
}

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function ogImage(url) {
  if (!url) return undefined;
  return [{ url: cldUrl(url, { width: 1200, height: 630, crop: "fill" }), width: 1200, height: 630 }];
}

/** Build a Next.js metadata object for a public page. */
export function pageMetadata({ title, description, path, image, type = "website", noindex = false, absoluteTitle = false }) {
  const desc = truncate(plainText(description || ""), 158);
  const meta = {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc || undefined,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: desc || undefined,
      url: path,
      siteName: "Rushdi Ashique Photography",
      locale: "en_CA",
      type,
      images: ogImage(image),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description: desc || undefined },
  };
  // Only set robots when this page itself must not be indexed; otherwise the
  // layout's host-based rule (noindex on non-production hosts) applies.
  if (noindex) meta.robots = { index: false, follow: false };
  return meta;
}

// ------------------------------------------------------------- structured data
export function personLd(site) {
  const s = site.settings;
  return {
    "@context": "https://schema.org",
    "@type": ["Person"],
    "@id": `${siteUrl()}/#rushdi`,
    name: "Rushdi Ashique",
    jobTitle: "Photographer",
    url: siteUrl(),
    email: s.email ? `mailto:${s.email}` : undefined,
    telephone: s.phone || undefined,
    address: { "@type": "PostalAddress", addressLocality: "Ottawa", addressRegion: "ON", addressCountry: "CA" },
    sameAs: [s.instagram, s.facebook, s.linkedin].filter(Boolean),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    name: "Rushdi Ashique Photography",
    url: siteUrl(),
    inLanguage: "en-CA",
    publisher: { "@id": `${siteUrl()}/#rushdi` },
  };
}

export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.href),
    })),
  };
}

export function galleryLd(gallery) {
  const photos = gallery.albums.flatMap((a) => a.photos).slice(0, 30);
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: gallery.title,
    description: plainText(gallery.description) || undefined,
    url: absoluteUrl(gallery.href),
    author: { "@id": `${siteUrl()}/#rushdi` },
    image: photos.map((p) => ({
      "@type": "ImageObject",
      contentUrl: cldUrl(p.url, { width: 1600 }),
      caption: p.caption || p.alt || undefined,
      width: p.width || undefined,
      height: p.height || undefined,
      creator: { "@type": "Person", name: "Rushdi Ashique" },
    })),
  };
}

export function articleLd(story) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: plainText(story.excerpt) ? truncate(plainText(story.excerpt), 200) : undefined,
    image: story.cover ? [cldUrl(story.cover, { width: 1600 })] : undefined,
    datePublished: story.date || undefined,
    author: { "@id": `${siteUrl()}/#rushdi`, "@type": "Person", name: "Rushdi Ashique" },
    mainEntityOfPage: absoluteUrl(story.href),
  };
}

export function serviceLd(session) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: session.name,
    serviceType: "Photography session",
    description: plainText(session.summary || session.description) || undefined,
    provider: { "@id": `${siteUrl()}/#rushdi`, "@type": "Person", name: "Rushdi Ashique" },
    areaServed: { "@type": "City", name: "Ottawa" },
    url: absoluteUrl(session.href),
    image: session.cover ? cldUrl(session.cover, { width: 1200 }) : undefined,
  };
}

/** Serialise JSON-LD safely for a <script> tag. */
export function ldJson(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
