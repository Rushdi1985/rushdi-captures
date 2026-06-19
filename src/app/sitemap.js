import { connectToDb } from "@/libs/connectToDb";
import Story from "@/models/Story/StoryModel";
import Gallery from "@/models/Gallery/GalleryModel";
import Album from "@/models/Gallery/AlbumModel";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.rushdicaptures.com";

export default async function sitemap() {
  // Static routes — always include
  const staticRoutes = [
    { url: BASE_URL, lastModified: new Date(), priority: 1.0 },
    { url: `${BASE_URL}/galleries`, lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/strangers`, lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/stories`, lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), priority: 0.7 },
  ];

  try {
    await connectToDb();

    // Story pages
    const stories = await Story.find({}).select("slug updatedAt").lean();

    const storyRoutes = stories
      .filter((s) => s.slug)
      .map((s) => ({
        url: `${BASE_URL}/stories/${s.slug}`,
        lastModified: s.updatedAt || new Date(),
        priority: 0.8,
      }));

    // Gallery → Album pages.
    // Album model is imported so its schema is registered before populate().
    const galleries = await Gallery.find({})
      .select("_id albumId updatedAt")
      .populate({ path: "albumId", select: "_id updatedAt" })
      .lean();

    const galleryRoutes = [];
    galleries.forEach((gallery) => {
      if (!gallery.albumId?.length) return;
      gallery.albumId.forEach((album) => {
        galleryRoutes.push({
          url: `${BASE_URL}/galleries/${gallery._id}/${album._id}`,
          lastModified: album.updatedAt || gallery.updatedAt || new Date(),
          priority: 0.7,
        });
      });
      // Also include the gallery album-list page
      galleryRoutes.push({
        url: `${BASE_URL}/galleries/${gallery._id}`,
        lastModified: gallery.updatedAt || new Date(),
        priority: 0.75,
      });
    });

    return [...staticRoutes, ...storyRoutes, ...galleryRoutes];
  } catch (error) {
    // If DB fails, return static routes only
    console.warn("Sitemap DB error:", error.message);
    return staticRoutes;
  }
}

// Album is referenced via populate above; this no-op keeps the import from
// being tree-shaken so the Mongoose model stays registered.
void Album;
