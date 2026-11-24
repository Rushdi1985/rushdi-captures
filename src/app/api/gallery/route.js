import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { knownCategorySlugs } from "@/lib/server/categoryStore";
import { normaliseGalleryForAdmin, resolveGalleryCover } from "@/lib/server/galleries";
import { revalidateContent } from "@/lib/server/revalidate";
import { normaliseCategorySlug } from "@/lib/categories";
import { slugify } from "@/lib/text";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function uniqueSlug(base, excludeId) {
  const root = slugify(base) || "gallery";
  let slug = root;
  for (let i = 2; i < 50; i++) {
    const clash = await Gallery.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }).select("_id").lean();
    if (!clash) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

async function validCategory(value) {
  const slug = normaliseCategorySlug(value);
  const known = await knownCategorySlugs();
  return known.includes(slug) ? slug : null;
}

/**
 * Create a gallery. Category is REQUIRED and must be a real category — galleries
 * can no longer be created into the hidden "other" bucket (REL-03). A default
 * album is created so photos can be dropped in straight away.
 */
export async function POST(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Please give the gallery a title." }, { status: 400 });
    const category = await validCategory(body.category);
    if (!category) return NextResponse.json({ error: "Please choose a category." }, { status: 400 });

    const gallery = await Gallery.create({
      title,
      description: String(body.description || "").trim(),
      category,
      featured: !!body.featured,
      layout: ["masonry", "portrait", "wide"].includes(body.layout) ? body.layout : "masonry",
      coverImage: typeof body.coverImage === "string" ? body.coverImage : "",
      slug: await uniqueSlug(title),
    });
    const album = await Album.create({ title: "Photos", galleryId: gallery._id, featured: true });
    gallery.albumId = [album._id];
    await gallery.save();

    revalidateContent();
    return NextResponse.json({ success: true, data: { ...gallery.toObject(), albumId: [album._id] } });
  } catch (err) {
    return handleValidationError(err);
  }
}

/** Admin listing with resolved covers, photo counts and sample-data flags. */
export async function GET(request) {
  try {
    await connectToDb();
    const url = new URL(request.url);
    const category = url.searchParams.get("category");
    const size = Math.min(parseInt(url.searchParams.get("size") || "500", 10) || 500, 500);
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1);

    const all = await Gallery.find({}).sort({ order: 1, createdAt: -1 }).lean();
    const filtered = category && category !== "all"
      ? all.filter((g) => normaliseCategorySlug(g.category) === normaliseCategorySlug(category))
      : all;
    const pageItems = filtered.slice((page - 1) * size, page * size);

    const albums = await Album.find({ galleryId: { $in: pageItems.map((g) => g._id) } }).select("_id galleryId").lean();
    const albumToGallery = new Map(albums.map((a) => [String(a._id), String(a.galleryId)]));
    const photos = await ImageTable.find({ albumId: { $in: albums.map((a) => a._id) } })
      .select("image featured order createdAt albumId title")
      .lean();
    const byGallery = new Map();
    for (const p of photos) {
      const gid = albumToGallery.get(String(p.albumId?.[0]));
      if (!gid) continue;
      if (!byGallery.has(gid)) byGallery.set(gid, []);
      byGallery.get(gid).push(p);
    }
    const data = pageItems.map((g) => {
      const list = byGallery.get(String(g._id)) || [];
      return normaliseGalleryForAdmin(g, { cover: resolveGalleryCover(g, list), photoCount: list.length });
    });
    return NextResponse.json({ success: true, count: filtered.length, data });
  } catch (err) {
    return handleValidationError(err);
  }
}

/**
 * Delete a gallery record (and its albums/photo records). Photo FILES are kept
 * in Cloudinary — they can be permanently removed from the Photo library.
 */
export async function DELETE(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const galleryId = new URL(request.url).searchParams.get("id");
    const gallery = await Gallery.findById(galleryId);
    if (!gallery) return NextResponse.json({ success: false, message: "Gallery not found" }, { status: 404 });
    const albums = await Album.find({ galleryId }).select("_id imageId").lean();
    await ImageTable.deleteMany({ albumId: { $in: albums.map((a) => a._id) } });
    await Album.deleteMany({ galleryId });
    await Gallery.findByIdAndDelete(galleryId);
    revalidateContent();
    return NextResponse.json({ success: true, message: "Gallery removed. Its photo files are kept in your library." });
  } catch (err) {
    return handleValidationError(err);
  }
}

/** Update gallery settings. Only whitelisted fields; `coverImage` changes only when sent. */
export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const galleryId = new URL(request.url).searchParams.get("updateId");
    const body = await request.json();
    const gallery = await Gallery.findById(galleryId);
    if (!gallery) return NextResponse.json({ success: false, message: "gallery not found" }, { status: 404 });

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) return NextResponse.json({ error: "Title can’t be empty." }, { status: 400 });
      if (title !== gallery.title) gallery.slug = await uniqueSlug(title, gallery._id);
      gallery.title = title;
    }
    if (typeof body.description === "string") gallery.description = body.description.trim();
    if (Object.prototype.hasOwnProperty.call(body, "category")) {
      const category = await validCategory(body.category);
      if (!category) return NextResponse.json({ error: "Please choose a category." }, { status: 400 });
      gallery.category = category;
    }
    if (typeof body.featured === "boolean") gallery.featured = body.featured;
    if (body.homeOrder === null || Number.isFinite(body.homeOrder)) gallery.homeOrder = body.homeOrder;
    if (Number.isFinite(body.order)) gallery.order = body.order;
    if (["masonry", "portrait", "wide"].includes(body.layout)) gallery.layout = body.layout;
    if (typeof body.coverImage === "string") gallery.coverImage = body.coverImage;
    if (!gallery.slug) gallery.slug = await uniqueSlug(gallery.title, gallery._id);
    await gallery.save();

    revalidateContent();
    return NextResponse.json({ success: true, message: "gallery updated", data: gallery });
  } catch (err) {
    return handleValidationError(err);
  }
}
