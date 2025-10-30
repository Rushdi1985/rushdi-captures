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

    const data = await Gallery.create(body);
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

    const totalGalleries = await Gallery.countDocuments();
    const requestedSize = parseInt(url.searchParams.get("size") || "", 10);
    const size =
      Number.isFinite(requestedSize) && requestedSize > 0
        ? requestedSize
        : totalGalleries || 0;
    const skip = size >= totalGalleries ? 0 : (page - 1) * size;

    const galleries = await Gallery.find({})
      .skip(skip)
      .limit(size)
      .sort({ createdAt: -1 })
      .populate({
        path: "albumId",
        match: { featured: true },
        options: { lean: true },
        populate: {
          path: "imageId",
          match: { featured: true },
          select: "image",
          options: { lean: true },
        },
      })
      .lean();

    if (!galleries || galleries.length === 0) {
      return NextResponse.json({ success: false, data: [] });
    }

    const galleriesWithAlbums = galleries.map((gallery) => {
      const featuredAlbum = Array.isArray(gallery.albumId)
        ? gallery.albumId.find(Boolean)
        : null;
      const featuredImage = Array.isArray(featuredAlbum?.imageId)
        ? featuredAlbum.imageId.find(Boolean)
        : null;

      return {
        _id: gallery._id,
        title: gallery.title,
        description: gallery.description,
        image: featuredImage?.image || "",
      };
    });

    return NextResponse.json({
      success: true,
      count: totalGalleries,
      data: galleriesWithAlbums,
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
