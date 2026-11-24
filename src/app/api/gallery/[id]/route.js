import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { requireAdmin, isId } from "@/lib/server/auth";
import { normaliseGalleryForAdmin, resolveGalleryCover } from "@/lib/server/galleries";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Everything the gallery editor needs in one request. */
export async function GET(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  try {
    if (!isId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await connectToDb();
    const gallery = await Gallery.findById(params.id).lean();
    if (!gallery) return NextResponse.json({ error: "Not found" }, { status: 404 });
    let albums = await Album.find({ galleryId: gallery._id }).sort({ order: 1, createdAt: 1 }).lean();
    const photos = await ImageTable.find({ albumId: { $in: albums.map((a) => a._id) } })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v")
      .lean();
    const data = {
      gallery: normaliseGalleryForAdmin(gallery, { cover: resolveGalleryCover(gallery, photos), photoCount: photos.length }),
      albums: albums.map((a) => ({
        _id: String(a._id),
        title: a.title,
        order: a.order,
        photos: photos.filter((p) => String(p.albumId?.[0]) === String(a._id)),
      })),
    };
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return handleValidationError(err);
  }
}
