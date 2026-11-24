import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import Hero from "@/models/Home/HeroModel";
import About from "@/models/About/AboutModel";
import Stories from "@/models/Story/StoryModel";
import Session from "@/models/Sessions/SessionModel";
import Category from "@/models/Portfolio/CategoryModel";
import Highlight from "@/models/Home/HighlightModel";
import { isMockImage } from "@/lib/placeholder";

/**
 * Build the photo library: every image URL the site knows about, with where it
 * is used. Small dataset, so a scan is simpler and more reliable than keeping
 * reference counts in sync.
 */
export async function buildLibrary() {
  const [photos, albums, galleries, hero, about, stories, sessions, categories, highlights] = await Promise.all([
    ImageTable.find({}).select("image width height albumId createdAt title alt").lean(),
    Album.find({}).select("_id galleryId title").lean(),
    Gallery.find({}).select("_id title coverImage").lean(),
    Hero.findOne({}).lean(),
    About.findOne({}).lean(),
    Stories.find({}).select("title featured1 featured2 featured3 otherPhotos coverImage blocks").lean(),
    Session.find({}).select("name coverImage").lean(),
    Category.find({}).select("name coverImage").lean(),
    Highlight.find({}).select("title image").lean(),
  ]);

  const items = new Map();
  const add = (url, use, meta = {}) => {
    if (!url) return;
    const entry = items.get(url) || { url, usages: [], ...meta };
    if (use) entry.usages.push(use);
    Object.assign(entry, Object.fromEntries(Object.entries(meta).filter(([, v]) => v !== undefined && v !== null)));
    items.set(url, entry);
  };

  const galleryById = new Map(galleries.map((g) => [String(g._id), g]));
  const albumById = new Map(albums.map((a) => [String(a._id), a]));
  for (const p of photos) {
    const album = albumById.get(String(p.albumId?.[0]));
    const gallery = album ? galleryById.get(String(album.galleryId)) : null;
    add(p.image, { kind: "gallery", label: gallery ? `Gallery “${gallery.title}”` : "Gallery photo", galleryId: gallery?._id && String(gallery._id) }, {
      width: p.width,
      height: p.height,
      createdAt: p.createdAt,
      isSample: isMockImage(p),
    });
  }
  for (const g of galleries) if (g.coverImage) add(g.coverImage, { kind: "cover", label: `Cover of “${g.title}”` });
  if (hero) {
    const selected = hero.selectedPhoto || hero.photos?.[hero.photos.length - 1];
    for (const p of hero.photos || []) add(p, p === selected ? { kind: "hero", label: "Homepage hero" } : null);
    if (selected) add(selected, (hero.photos || []).includes(selected) ? null : { kind: "hero", label: "Homepage hero" });
  }
  if (about?.photos) add(about.photos, { kind: "about", label: "About portrait" });
  for (const s of stories) {
    const urls = new Set([s.coverImage, s.featured1, s.featured2, s.featured3, ...(s.otherPhotos || [])]);
    for (const b of s.blocks || []) {
      if (b.url) urls.add(b.url);
      for (const u of b.urls || []) urls.add(u);
    }
    for (const u of urls) add(u, { kind: "story", label: `Story “${s.title}”` });
  }
  for (const s of sessions) add(s.coverImage, { kind: "session", label: `Session “${s.name}”` });
  for (const c of categories) add(c.coverImage, { kind: "category", label: `Category “${c.name}”` });
  for (const h of highlights) add(h.image, { kind: "highlight", label: `Highlight “${h.title}”` });

  return [...items.values()].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

export async function findUsages(url) {
  const library = await buildLibrary();
  return library.find((i) => i.url === url)?.usages || [];
}
