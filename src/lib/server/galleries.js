import { isMockGallery, isMockImage, isPlaceholderUrl } from "@/lib/placeholder";
import { normaliseCategorySlug } from "@/lib/categories";
import { slugify } from "@/lib/text";

/** Pick the cover URL for a gallery from its explicit cover or its photos. */
export function resolveGalleryCover(gallery, photos = []) {
  if (gallery?.coverImage && !isPlaceholderUrl(gallery.coverImage)) return gallery.coverImage;
  const usable = photos.filter((p) => p?.image && !isMockImage(p));
  const featured = usable.find((p) => p.featured);
  return (featured || usable[0])?.image || "";
}

export function galleryIsSample(gallery) {
  return isMockGallery(gallery);
}

export function gallerySlug(gallery) {
  return gallery?.slug || slugify(gallery?.title) || String(gallery?._id || "");
}

/** Sort photos the way the owner arranged them (order, then upload time). */
export function sortPhotos(photos = []) {
  return [...photos].sort((a, b) => {
    const ao = Number.isFinite(a.order) ? a.order : 0;
    const bo = Number.isFinite(b.order) ? b.order : 0;
    if (ao !== bo) return ao - bo;
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
  });
}

export function normaliseGalleryForAdmin(gallery, { cover = "", photoCount = 0 } = {}) {
  return {
    _id: String(gallery._id),
    title: gallery.title,
    description: gallery.description || "",
    category: normaliseCategorySlug(gallery.category),
    rawCategory: gallery.category || "other",
    coverImage: gallery.coverImage || "", // explicit choice only
    image: cover, // resolved cover for display
    featured: !!gallery.featured,
    homeOrder: gallery.homeOrder ?? null,
    slug: gallerySlug(gallery),
    layout: gallery.layout || "masonry",
    order: gallery.order || 0,
    isSample: galleryIsSample(gallery),
    photoCount,
    albumId: (gallery.albumId || []).map(String),
    createdAt: gallery.createdAt,
  };
}
