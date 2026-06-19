import { NextResponse } from "next/server";
import { connectToDb } from "@/libs/connectToDb";
import Gallery from "@/models/Gallery/GalleryModel";
import Album from "@/models/Gallery/AlbumModel";
import ImageTable from "@/models/Gallery/ImageTable";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDb();

    // Get all strangers galleries
    const galleries = await Gallery.find({ category: "strangers" }).select(
      "_id title albumId"
    );

    if (!galleries.length) {
      return NextResponse.json({ success: true, data: [] });
    }

    const galleryIds = galleries.map((g) => g._id);

    // Get all albums in those galleries
    const albums = await Album.find({
      galleryId: { $in: galleryIds },
    }).select("_id title imageId");

    const albumIds = albums.map((a) => a._id);

    // Get all images in those albums
    const images = await ImageTable.find({
      albumId: { $in: albumIds },
    }).select("image title _id");

    const data = images
      .filter((img) => img.image)
      .map((img) => ({
        _id: img._id,
        image: img.image,
        title: img.title || "",
      }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.warn("strangers API error:", error.message);
    return NextResponse.json({ success: false, data: [] }, { status: 500 });
  }
}
