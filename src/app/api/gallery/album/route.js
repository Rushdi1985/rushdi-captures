import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Please name the album." }, { status: 400 });
    const gallery = await Gallery.findById(body.galleryId);
    if (!gallery) return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    const count = await Album.countDocuments({ galleryId: gallery._id });
    const album = await Album.create({
      title,
      description: String(body.description || ""),
      galleryId: gallery._id,
      order: count,
      featured: count === 0,
    });
    await Gallery.findByIdAndUpdate(gallery._id, { $push: { albumId: album._id } });
    revalidateContent();
    return NextResponse.json({ success: true, data: album });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function GET(request) {
  try {
    await connectToDb();
    const id = new URL(request.url).searchParams.get("id");
    const query = id && id !== "undefined" ? { galleryId: id } : {};
    const [albums, gallery] = await Promise.all([
      Album.find(query).sort({ order: 1, createdAt: 1 }).lean(),
      id && id !== "undefined" ? Gallery.findById(id).select("title category").lean() : null,
    ]);
    const covers = await ImageTable.find({ albumId: { $in: albums.map((a) => a._id) } })
      .select("image featured albumId order createdAt")
      .sort({ featured: -1, order: 1, createdAt: 1 })
      .lean();
    const coverByAlbum = new Map();
    for (const p of covers) {
      const key = String(p.albumId?.[0]);
      if (!coverByAlbum.has(key)) coverByAlbum.set(key, p.image);
    }
    const data = albums.map((a) => ({
      _id: a._id,
      title: a.title,
      description: a.description,
      featured: a.featured,
      order: a.order,
      image: coverByAlbum.get(String(a._id)) || "",
    }));
    return NextResponse.json({
      success: true,
      data,
      galleryTitle: gallery?.title,
      galleryCategory: gallery?.category,
      count: data.length,
    });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const albumId = new URL(request.url).searchParams.get("updateId");
    const body = await request.json();
    const update = {};
    if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim();
    if (typeof body.description === "string") update.description = body.description;
    if (Number.isFinite(body.order)) update.order = body.order;
    const album = await Album.findByIdAndUpdate(albumId, { $set: update }, { new: true });
    if (!album) return NextResponse.json({ success: false, message: "album not found" }, { status: 404 });
    revalidateContent();
    return NextResponse.json({ success: true, data: album });
  } catch (err) {
    return handleValidationError(err);
  }
}

/** Removes an album and its photo records. Files stay in the library. */
export async function DELETE(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const albumId = new URL(request.url).searchParams.get("id");
    const album = await Album.findById(albumId).lean();
    if (!album) return NextResponse.json({ success: false, message: "Album not found" }, { status: 404 });
    const siblings = await Album.countDocuments({ galleryId: album.galleryId });
    if (siblings <= 1) {
      return NextResponse.json({ error: "A gallery needs at least one album. Delete the gallery instead." }, { status: 400 });
    }
    await ImageTable.deleteMany({ albumId: album._id });
    await Gallery.findByIdAndUpdate(album.galleryId, { $pull: { albumId: album._id } });
    await Album.findByIdAndDelete(albumId);
    revalidateContent();
    return NextResponse.json({ success: true, message: "Album removed. Photo files are kept in your library." });
  } catch (err) {
    return handleValidationError(err);
  }
}
