import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request, response) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();

    const { title, description, featured, category, coverImage } = body;
    const data = await Gallery.create({
      title,
      description,
      featured,
      category,
      coverImage,
    });
    revalidateTag("gallery");
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function GET(request, response) {
  try {
    await connectToDb();
    const url = new URL(request.url);
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1);

    // Optional category filter (?category=). "all" or empty = no filter.
    const category = url.searchParams.get("category");
    const query = category && category !== "all" ? { category } : {};

    const totalGalleries = await Gallery.countDocuments(query);
    const requestedSize = parseInt(url.searchParams.get("size") || "", 10);
    const size =
      Number.isFinite(requestedSize) && requestedSize > 0
        ? requestedSize
        : totalGalleries || 0;
    const skip = size >= totalGalleries ? 0 : (page - 1) * size;

    // Fetch galleries lean so albumId stays the FULL array of album ids
    // (needed to decide direct-link vs album-list navigation).
    const galleries = await Gallery.find(query)
      .skip(skip)
      .limit(size)
      .sort({ createdAt: -1 })
      .lean();

    if (!galleries || galleries.length === 0) {
      return NextResponse.json({ success: false, count: totalGalleries, data: [] });
    }

    // Build a fallback cover for galleries without an explicit coverImage,
    // using the existing featured-album → featured-image chain.
    const needCoverIds = galleries
      .filter((g) => !g.coverImage)
      .map((g) => g._id);

    const coverByGallery = {};
    if (needCoverIds.length > 0) {
      const featuredAlbums = await Album.find({
        galleryId: { $in: needCoverIds },
        featured: true,
      })
        .select("galleryId imageId")
        .populate({
          path: "imageId",
          match: { featured: true },
          select: "image",
          options: { lean: true },
        })
        .lean();

      featuredAlbums.forEach((album) => {
        const featuredImage = Array.isArray(album.imageId)
          ? album.imageId.find(Boolean)
          : null;
        const key = String(album.galleryId);
        if (featuredImage?.image && !coverByGallery[key]) {
          coverByGallery[key] = featuredImage.image;
        }
      });
    }

    const data = galleries.map((gallery) => {
      const chainImage = coverByGallery[String(gallery._id)] || "";
      const cover = gallery.coverImage || chainImage;

      return {
        _id: gallery._id,
        title: gallery.title,
        description: gallery.description,
        category: gallery.category || "other",
        coverImage: cover,
        image: cover, // backward compat for ImageStrip / HomePortfolio
        albumId: Array.isArray(gallery.albumId)
          ? gallery.albumId.map((a) => String(a))
          : [],
      };
    });

    return NextResponse.json({
      success: true,
      count: totalGalleries,
      data,
    });
  } catch (error) {
    console.error({ error });
    return handleValidationError(error);
  }
}

export async function DELETE(request, response) {
  try {
    await connectToDb();
    const galleryId = new URL(request.url).searchParams.get("id");

    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Step 1: Fetch the gallery based on its ID
    const gallery = await Gallery.findById(galleryId);

    if (!gallery) {
      return NextResponse.json({
        success: false,
        message: "Gallery not found",
      });
    }

    // Step 2: Fetch all albums associated with the gallery
    const albums = await Album.find({ galleryId }).select("imageId").lean();
    const imagesToDeleteIds = albums.flatMap((album) => album.imageId || []);

    if (imagesToDeleteIds.length > 0) {
      const images = await ImageTable.find({ _id: { $in: imagesToDeleteIds } })
        .select("image")
        .lean();

      await Promise.all(
        images.map(({ image }) => deleteFromCloudinary(image))
      );

      await ImageTable.deleteMany({ _id: { $in: imagesToDeleteIds } });
    }

    await Album.deleteMany({ galleryId });

    // Step 6: Finally, delete the gallery itself
    await Gallery.findByIdAndDelete(galleryId);

    revalidateTag("gallery");

    return NextResponse.json({
      success: true,
      message: "gallery and associated data deleted",
    });
  } catch (error) {
    console.log({ error });
    return handleValidationError(error);
  }
}
export async function PUT(request, response) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const galleryId = new URL(request.url).searchParams.get("updateId");
    const body = await request.json();

    // body may carry title/description/featured/category/coverImage — all are
    // schema fields, so a partial pass-through update persists them safely.
    const gallery = await Gallery.findByIdAndUpdate(galleryId, body);

    if (!gallery) {
      return NextResponse.json({
        success: false,
        message: "gallery not found",
      });
    }

    revalidateTag("gallery");

    return NextResponse.json({ success: true, message: "gallery updated" });
  } catch (error) {
    console.log({ error });
    return handleValidationError(error);
  }
}
