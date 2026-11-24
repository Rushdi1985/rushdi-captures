// Server-only module (imports Mongoose models).
import * as React from "react";
import { connectToDb } from "@/libs/connectToDb";
import Gallery from "@/models/Gallery/GalleryModel";
import Album from "@/models/Gallery/AlbumModel";
import ImageTable from "@/models/Gallery/ImageTable";
import Hero from "@/models/Home/HeroModel";
import About from "@/models/About/AboutModel";
import Stories from "@/models/Story/StoryModel";
import Settings from "@/models/Settings/SettingsModel";
import Session from "@/models/Sessions/SessionModel";
import Category from "@/models/Portfolio/CategoryModel";
import Review from "@/models/Home/ReviewModel";
import { resolveCategories, normaliseCategorySlug, UNCATEGORISED } from "@/lib/categories";
import { isMockGallery, isMockImage, isMockStory, isPlaceholderUrl, publicUrl } from "@/lib/placeholder";
import { resolveText, DEFAULT_TAGLINE } from "@/lib/siteText";
import { slugify } from "@/lib/text";
import { sortPhotos } from "@/lib/server/galleries";

// Public read layer. Server components call these directly (no HTTP self-calls,
// no Data Cache), so what the owner saves is what visitors see on the next load.
// Sample/seed records are filtered out everywhere here.

// React.cache de-duplicates reads within one request (Next.js provides it);
// plain functions are used outside Next (unit tests).
const cache = typeof React.cache === "function" ? React.cache : (fn) => fn;

const toPlain = (v) => JSON.parse(JSON.stringify(v ?? null));

// ---------------------------------------------------------------- raw loaders
const loadRaw = cache(async () => {
  await connectToDb(); // no-op in preview mode (in-memory models)
  const [galleries, albums, photos, hero, about, stories, settings, sessions, categories, reviews] = await Promise.all([
    Gallery.find({}).lean(),
    Album.find({}).lean(),
    ImageTable.find({}).select("-__v").lean(),
    Hero.findOne({}, {}, { sort: { createdAt: -1 } }).lean(),
    About.findOne({}).lean(),
    Stories.find({}).select("-__v").lean(),
    Settings.findOne({}).lean(),
    Session.find({}).lean(),
    Category.find({}).lean(),
    Review.find({}).sort({ order: 1, createdAt: 1 }).lean(),
  ]);
  return toPlain({ galleries, albums, photos, hero, about, stories, settings, sessions, categories, reviews });
});

// ---------------------------------------------------------------- site-wide
export const getSite = cache(async () => {
  const raw = await loadRaw();
  const s = raw.settings || {};
  const categories = resolveCategories(raw.categories);
  return {
    settings: {
      phone: s.phone || "+1 613 220 1165",
      email: s.email || "rushdi.ashique@gmail.com",
      location: s.location || "Ottawa, Ontario, Canada",
      instagram: s.instagram || "",
      facebook: s.facebook || "",
      linkedin: s.linkedin || "",
      seoTitle: s.seoTitle || "",
      seoDesc: s.seoDesc || "",
      bookingActive: s.bookingActive === true,
      bookingUrl: s.bookingUrl || "",
      consultationUrl: s.consultationUrl || "",
    },
    text: resolveText(s.text),
    categories,
    menuCategories: categories.filter((c) => c.showInMenu),
  };
});

// ---------------------------------------------------------------- galleries
const buildGalleries = cache(async () => {
  const raw = await loadRaw();
  const categories = resolveCategories(raw.categories);
  const known = categories.map((c) => c.slug);
  const albumsByGallery = new Map();
  for (const a of raw.albums || []) {
    const key = String(a.galleryId);
    if (!albumsByGallery.has(key)) albumsByGallery.set(key, []);
    albumsByGallery.get(key).push(a);
  }
  const photosByAlbum = new Map();
  for (const p of raw.photos || []) {
    if (isMockImage(p) || isPlaceholderUrl(p.image)) continue;
    const key = String(p.albumId?.[0] ?? p.albumId);
    if (!photosByAlbum.has(key)) photosByAlbum.set(key, []);
    photosByAlbum.get(key).push(p);
  }

  const usedSlugs = new Set();
  return (raw.galleries || [])
    .filter((g) => !isMockGallery(g))
    .map((g) => {
      const albums = (albumsByGallery.get(String(g._id)) || [])
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || new Date(a.createdAt) - new Date(b.createdAt))
        .map((a) => ({
          id: String(a._id),
          title: a.title,
          description: a.description || "",
          photos: sortPhotos(photosByAlbum.get(String(a._id)) || []).map((p) => ({
            id: String(p._id),
            url: p.image,
            width: p.width || null,
            height: p.height || null,
            alt: p.alt || "",
            caption: p.caption || "",
            featured: !!p.featured,
          })),
        }))
        .filter((a) => a.photos.length);
      const photos = albums.flatMap((a) => a.photos);
      const cover =
        publicUrl(g.coverImage) || photos.find((p) => p.featured)?.url || photos[0]?.url || "";
      const category = known.includes(normaliseCategorySlug(g.category))
        ? normaliseCategorySlug(g.category)
        : UNCATEGORISED;
      let slug = g.slug || slugify(g.title) || String(g._id);
      if (usedSlugs.has(slug)) slug = `${slug}-${String(g._id).slice(-4)}`;
      usedSlugs.add(slug);
      return {
        id: String(g._id),
        title: g.title,
        description: g.description || "",
        slug,
        category,
        layout: g.layout || "masonry",
        featured: !!g.featured,
        homeOrder: g.homeOrder ?? null,
        order: g.order ?? 0,
        createdAt: g.createdAt,
        cover,
        coverPhoto: photos.find((p) => p.url === cover) || null,
        albums,
        photoCount: photos.length,
        href: `/portfolio/${category}/${slug}`,
      };
    })
    .filter((g) => g.photoCount > 0)
    .sort((a, b) => a.order - b.order || new Date(b.createdAt) - new Date(a.createdAt));
});

export async function getPortfolio() {
  const [{ categories }, galleries] = await Promise.all([getSite(), buildGalleries()]);
  const withGalleries = categories.map((c) => {
    const list = galleries.filter((g) => g.category === c.slug);
    return {
      ...c,
      href: c.slug === "strangers" ? "/strangers" : `/portfolio/${c.slug}`,
      cover: publicUrl(c.coverImage) || list.find((g) => g.featured)?.cover || list[0]?.cover || "",
      galleries: list,
      photoCount: list.reduce((n, g) => n + g.photoCount, 0),
    };
  });
  return {
    categories: withGalleries.filter((c) => c.galleries.length || c.isProject),
    uncategorised: galleries.filter((g) => g.category === UNCATEGORISED),
  };
}

export async function getCategoryPage(slug) {
  const { categories, uncategorised } = await getPortfolio();
  if (slug === UNCATEGORISED) {
    return uncategorised.length
      ? { slug: UNCATEGORISED, name: "More work", intro: "", galleries: uncategorised, href: "/portfolio/other" }
      : null;
  }
  return categories.find((c) => c.slug === normaliseCategorySlug(slug)) || null;
}

export async function getGallery(categorySlug, gallerySlug) {
  const galleries = await buildGalleries();
  const gallery =
    galleries.find((g) => g.slug === gallerySlug) ||
    galleries.find((g) => g.id === gallerySlug);
  if (!gallery) return null;
  const siblings = galleries.filter((g) => g.category === gallery.category);
  const index = siblings.findIndex((g) => g.id === gallery.id);
  return {
    gallery,
    canonicalCategory: gallery.category,
    next: siblings.length > 1 ? siblings[(index + 1) % siblings.length] : null,
  };
}

/** Resolve a legacy /galleries/<galleryId>[/<albumId>] URL to the new one. */
export async function legacyGalleryHref(galleryId) {
  const gallery = (await buildGalleries()).find((g) => g.id === galleryId);
  return gallery?.href || null;
}

export const getStrangers = cache(async () => {
  const [{ categories }, galleries] = await Promise.all([getSite(), buildGalleries()]);
  const project = categories.find((c) => c.slug === "strangers") || { name: "Strangers", subtitle: "Street Portraits", intro: "" };
  const list = galleries.filter((g) => g.category === "strangers");
  return { project, galleries: list, photos: list.flatMap((g) => g.albums.flatMap((a) => a.photos)) };
});

// ---------------------------------------------------------------- stories
function legacyBlocks(s) {
  const blocks = [];
  if (s.description1) blocks.push({ type: "text", text: s.description1 });
  if (publicUrl(s.featured2)) blocks.push({ type: "photo", url: s.featured2, size: "full", caption: "" });
  if (s.description2) blocks.push({ type: "text", text: s.description2 });
  const rest = [s.featured3, ...(s.otherPhotos || [])].map(publicUrl).filter(Boolean);
  if (rest.length) blocks.push({ type: "photos", urls: rest, size: "wide", caption: "" });
  if (s.description3) blocks.push({ type: "text", text: s.description3 });
  return blocks;
}

function normaliseStory(s) {
  const blocks = (s.blocks?.length ? s.blocks : legacyBlocks(s)).map((b) => ({
    ...b,
    url: publicUrl(b.url),
    urls: (b.urls || []).map(publicUrl).filter(Boolean),
  })).filter((b) => (b.type === "photo" ? b.url : b.type === "photos" ? b.urls.length : true));
  const firstText = blocks.find((b) => b.type === "text")?.text || "";
  return {
    id: String(s._id),
    title: s.title,
    slug: s.slug,
    section: s.section === "approach" ? "approach" : "stories",
    status: s.status || "published",
    dek: s.dek || "",
    excerpt: s.dek || firstText,
    cover: publicUrl(s.coverImage) || publicUrl(s.featured1) || blocks.find((b) => b.type === "photo")?.url || "",
    location: (s.location || "").replace("[MOCK]", "").trim(),
    category: normaliseCategorySlug(s.category),
    date: s.publishedAt || s.createdAt,
    homeFeatured: !!s.homeFeatured,
    relatedSession: s.relatedSession || "",
    blocks,
    href: `/stories/${s.slug}`,
  };
}

const allStories = cache(async () => {
  const raw = await loadRaw();
  return (raw.stories || [])
    .filter((s) => !isMockStory(s))
    .map(normaliseStory)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
});

export async function listStories(section = "stories") {
  return (await allStories()).filter((s) => s.status !== "draft" && s.section === section);
}

/** Public story lookup; drafts only when `preview` is true (dashboard preview). */
export async function getStory(slug, { preview = false } = {}) {
  const story = (await allStories()).find((s) => s.slug === slug || (preview && s.id === slug));
  if (!story || (story.status === "draft" && !preview)) return null;
  return story;
}

// ---------------------------------------------------------------- sessions
function normaliseSession(s) {
  return {
    id: String(s._id),
    name: s.name,
    slug: s.slug,
    cover: publicUrl(s.coverImage),
    summary: s.summary || "",
    description: s.description || "",
    priceLabel: s.priceLabel || "",
    duration: s.duration || "",
    includes: s.includes || [],
    preparation: s.preparation || [],
    extras: (s.extras || []).map((e) => ({ ...e, id: e.id || slugify(e.name) })),
    estimator: s.estimator || { enabled: false, basePrice: null, currency: "CAD" },
    booking: s.booking || { mode: "inquiry", url: "", embed: true },
    relatedCategory: s.relatedCategory || "",
    relatedArticle: s.relatedArticle || "",
    showOnHome: !!s.showOnHome,
    order: s.order ?? 0,
    isFixture: !!s.isFixture,
    href: `/sessions/${s.slug}`,
  };
}

export async function listSessions() {
  const raw = await loadRaw();
  return (raw.sessions || [])
    .filter((s) => s.visible !== false)
    .map(normaliseSession)
    .sort((a, b) => a.order - b.order);
}

export async function getSession(slug) {
  return (await listSessions()).find((s) => s.slug === slug) || null;
}

// ---------------------------------------------------------------- about
export async function getAbout() {
  const raw = await loadRaw();
  const a = raw.about || {};
  return {
    text: a.text || "",
    shortBio: a.shortBio || "",
    photo: publicUrl(a.photos),
    photoAlt: a.photoAlt || "Rushdi Ashique",
    process: (a.process || []).filter((p) => p?.title || p?.text),
    reviews: (raw.reviews || []).map((r) => ({
      id: String(r._id),
      title: r.title || "",
      text: r.text || "",
      authorName: r.authorName || "",
      authorRole: r.authorRole || "",
    })),
  };
}

// ---------------------------------------------------------------- homepage
export async function getHomepage() {
  const raw = await loadRaw();
  const [site, galleries, portfolio, strangers, stories, approach, sessions, about] = await Promise.all([
    getSite(),
    buildGalleries(),
    getPortfolio(),
    getStrangers(),
    listStories("stories"),
    listStories("approach"),
    listSessions(),
    getAbout(),
  ]);

  const h = raw.hero || {};
  const heroPhoto = publicUrl(h.selectedPhoto) || publicUrl(h.photos?.[h.photos.length - 1]) || "";

  // Top strip: the galleries the owner chose (in his order). Until he chooses,
  // the newest real galleries are used — sample data can never appear.
  const chosen = galleries
    .filter((g) => g.featured && g.cover)
    .sort((a, b) => (a.homeOrder ?? 99) - (b.homeOrder ?? 99));
  const strip = (chosen.length ? chosen : [...galleries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
    .filter((g) => g.cover)
    .slice(0, 8);

  const selected = portfolio.categories
    .filter((c) => c.showOnHome && c.cover && !c.isProject)
    .sort((a, b) => a.homeOrder - b.homeOrder);

  const featuredStory = stories.find((s) => s.homeFeatured) || stories[0] || null;

  return {
    hero: {
      photo: heroPhoto,
      focalPoint: h.focalPoint || "center 35%",
      title: h.title || "Rushdi Ashique",
      tagline: h.subtitle || DEFAULT_TAGLINE,
    },
    strip,
    stripIsAutomatic: chosen.length === 0,
    selected,
    strangers: strangers.photos.length ? { ...strangers, photos: strangers.photos.slice(0, 7) } : null,
    featuredStory,
    moreStories: stories.filter((s) => s.id !== featuredStory?.id).slice(0, 2),
    sessions: (sessions.some((s) => s.showOnHome) ? sessions.filter((s) => s.showOnHome) : sessions).slice(0, 3),
    approach: approach.slice(0, 3),
    about,
    site,
  };
}

// ---------------------------------------------------------------- sitemap
export async function getSitemapEntries() {
  const [portfolio, galleries, stories, approach, sessions] = await Promise.all([
    getPortfolio(),
    buildGalleries(),
    listStories("stories"),
    listStories("approach"),
    listSessions(),
  ]);
  return {
    categories: portfolio.categories.filter((c) => !c.isProject).map((c) => c.href),
    galleries: galleries.map((g) => ({ href: g.href, updatedAt: g.createdAt })),
    stories: [...stories, ...approach].map((s) => ({ href: s.href, updatedAt: s.date })),
    sessions: sessions.filter((s) => !s.isFixture).map((s) => s.href),
  };
}
