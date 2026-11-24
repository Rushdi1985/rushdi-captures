import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { previewModeBlock, requireAdmin, isId } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { isSafeHttpUrl } from "@/lib/text";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// [imageTable] is an ALBUM id (historic naming kept for URL compatibility).

const photoQuery = (value) =>
  isId(value) ? { _id: value } : { image: value };

function cleanPhoto(input = {}) {
  const url = input.url || input.image;
  if (!isSafeHttpUrl(url)) return null;
  const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);
  return {
    image: url,
    publicId: typeof input.publicId === "string" ? input.publicId.slice(0, 300) : "",
    width: num(input.width),
    height: num(input.height),
    bytes: num(input.bytes),
  };
}

export async function GET(request, { params }) {
  try {
    await connectToDb();
    const albumId = params?.imageTable;
    if (!isId(albumId)) return NextResponse.json({ success: true, data: [] });
    const [images, album] = await Promise.all([
      ImageTable.find({ albumId }).sort({ order: 1, createdAt: 1 }).select("-__v").lean(),
      Album.findById(albumId).select("title galleryId").lean(),
    ]);
    return NextResponse.json({ success: true, data: images, albumTitle: album?.title, galleryId: album?.galleryId });
  } catch (err) {
    return handleValidationError(err);
  }
}

/**
 * Save uploaded photo(s) to the album. The uploader calls this once per file
 * as soon as that file reaches Cloudinary, so one failure never loses others.
 * Accepts { photo: {url, publicId, width, height, bytes} } or legacy { image: [urls] }.
 */
export async function POST(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const albumId = params.imageTable;
    const album = await Album.findById(albumId);
    if (!album) return NextResponse.json({ error: "Album not found" }, { status: 404 });

    const body = await request.json();
    const inputs = body.photo ? [body.photo] : (Array.isArray(body.image) ? body.image : []).map((url) => ({ url }));
    const photos = inputs.map(cleanPhoto).filter(Boolean);
    if (!photos.length) return NextResponse.json({ success: false, message: "No valid photo provided" }, { status: 400 });

    const last = await ImageTable.findOne({ albumId }).sort({ order: -1 }).select("order").lean();
    let next = (last?.order ?? -1) + 1;
    const hasCover = await ImageTable.exists({ albumId, featured: true });

    const created = [];
    for (const [i, photo] of photos.entries()) {
      // Idempotent: re-saving the same URL (e.g. a retry) returns the existing record.
      const existing = await ImageTable.findOne({ image: photo.image }).lean();
      if (existing) {
        created.push(existing);
        continue;
      }
      const doc = await ImageTable.create({
        ...photo,
        order: next++,
        featured: !hasCover && i === 0,
        albumId: [album._id],
      });
      created.push(doc.toObject());
    }
    await Album.findByIdAndUpdate(albumId, { $addToSet: { imageId: { $each: created.map((p) => p._id) } } });
    revalidateContent();
    return NextResponse.json({ success: true, data: body.photo ? created[0] : created });
  } catch (err) {
    return handleValidationError(err);
  }
}

/** Set a photo as the album cover (and optionally as the gallery cover). */
export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const params = new URL(request.url).searchParams;
    const id = params.get("id");
    if (!id) return NextResponse.json({ success: false, message: "Photo missing" }, { status: 400 });
    const photo = await ImageTable.findOne(photoQuery(id));
    if (!photo) return NextResponse.json({ success: false, message: "Photo not found" }, { status: 404 });
    await ImageTable.updateMany({ albumId: photo.albumId, _id: { $ne: photo._id } }, { $set: { featured: false } });
    photo.featured = true;
    await photo.save();
    if (params.get("galleryCover") !== "0") {
      const album = await Album.findById(photo.albumId?.[0]).select("galleryId").lean();
      if (album?.galleryId) await Gallery.findByIdAndUpdate(album.galleryId, { $set: { coverImage: photo.image } });
    }
    revalidateContent();
    return NextResponse.json({ success: true, data: photo });
  } catch (err) {
    return handleValidationError(err);
  }
}

/**
 * PATCH:
 *  { order: [photoId, ...] }                    -> reorder the album
 *  { id, caption?, alt? }                        -> edit photo details
 *  { id, replaceWith: {url, publicId, width, height, bytes} } -> replace file in place
 */
export async function PATCH(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const albumId = params.imageTable;
    const body = await request.json();

    if (Array.isArray(body.order)) {
      const ids = body.order.filter((id) => isId(id));
      await Promise.all(ids.map((id, index) => ImageTable.updateOne({ _id: id, albumId }, { $set: { order: index } })));
      revalidateContent();
      return NextResponse.json({ success: true });
    }

    const photo = await ImageTable.findOne({ ...photoQuery(body.id), albumId });
    if (!photo) return NextResponse.json({ error: "Photo not found" }, { status: 404 });

    if (body.replaceWith) {
      const next = cleanPhoto(body.replaceWith);
      if (!next) return NextResponse.json({ error: "Invalid replacement photo" }, { status: 400 });
      const previous = photo.image;
      Object.assign(photo, next);
      await photo.save();
      // Keep covers pointing at the new file where they used the old one.
      await Gallery.updateMany({ coverImage: previous }, { $set: { coverImage: next.image } });
    } else {
      if (typeof body.caption === "string") photo.caption = body.caption.slice(0, 500);
      if (typeof body.alt === "string") photo.alt = body.alt.slice(0, 300);
      await photo.save();
    }
    revalidateContent();
    return NextResponse.json({ success: true, data: photo });
  } catch (err) {
    if (err?.code === 11000) return NextResponse.json({ error: "That photo is already in a gallery." }, { status: 409 });
    return handleValidationError(err);
  }
}

/**
 * Remove a photo from its album. The file is NOT deleted from Cloudinary —
 * it stays in the Photo library until the owner deletes it permanently there.
 */
export async function DELETE(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, message: "Photo missing" }, { status: 400 });
    const photo = await ImageTable.findOne(photoQuery(id));
    if (!photo) return NextResponse.json({ success: false, message: "Photo not found" }, { status: 404 });

    await Album.updateMany({ _id: { $in: photo.albumId } }, { $pull: { imageId: photo._id } });
    await ImageTable.deleteOne({ _id: photo._id });
    if (photo.featured) {
      await ImageTable.findOneAndUpdate({ albumId: photo.albumId }, { featured: true }, { sort: { order: 1, createdAt: 1 } });
    }
    // If the gallery cover was this photo, fall back to automatic cover.
    await Gallery.updateMany({ coverImage: photo.image }, { $set: { coverImage: "" } });
    revalidateContent();
    return NextResponse.json({ success: true, message: "Removed from the gallery. The file is kept in your library." });
  } catch (err) {
    return handleValidationError(err);
  }
}
