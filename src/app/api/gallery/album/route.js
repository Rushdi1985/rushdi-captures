import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();

    if (body.featured) {
      await Album.updateMany(
        { galleryId: body.galleryId, featured: true },
        { $set: { featured: false } }
      );
    }

    const album = await Album.create(body);

    await Gallery.findByIdAndUpdate(body.galleryId, {
      $push: { albumId: album._id },
    });

    revalidateTag("album");
    return NextResponse.json({ success: true, data: album });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function GET(request) {
  try {
    await connectToDb();
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1);
    const requestedSize = parseInt(url.searchParams.get("size") || "", 10);

    const query =
      id && id !== "undefined"
        ? { galleryId: id }
        : {};

    const total = await Album.countDocuments(query);
    const size =
      Number.isFinite(requestedSize) && requestedSize > 0
        ? requestedSize
        : total || 0;
    const skip = size >= total ? 0 : (page - 1) * size;

    const [albums, galleryTitleDoc] = await Promise.all([
      Album.find(query)
        .skip(skip)
        .limit(size)
        .select("-__v -createdAt -updatedAt")
        .sort({ createdAt: -1 })
        .populate({
          path: "imageId",
          match: { featured: true },
          select: "image",
          options: { lean: true },
        })
        .lean(),
      id && id !== "undefined"
        ? Gallery.findById(id).select("title category").lean()
        : null,
    ]);

    const data = albums.map((album) => {
      const featuredImage = Array.isArray(album.imageId)
        ? album.imageId.find(Boolean)
        : null;
      return {
        _id: album._id,
        title: album.title,
        description: album.description,
        featured: album.featured,
        image: featuredImage?.image || "",
      };
    });

    if (data.length === 0) {
      return NextResponse.json({
        success: false,
        galleryTitle: galleryTitleDoc?.title,
        galleryCategory: galleryTitleDoc?.category,
        data: [],
      });
    }

    return NextResponse.json({
      success: true,
      data,
      galleryTitle: galleryTitleDoc?.title,
      galleryCategory: galleryTitleDoc?.category,
      count: total,
    });
  } catch (error) {
    console.log({ error });
    return handleValidationError(error);
  }
}

export async function PUT(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = new URL(request.url);
    const albumId = url.searchParams.get("updateId");
    const galleryId = url.searchParams.get("galleryId");
    const body = await request.json();

    if (body.featured) {
      await Album.updateMany(
        { galleryId, featured: true, _id: { $ne: albumId } },
        { $set: { featured: false } }
      );
    }

    const album = await Album.findByIdAndUpdate(albumId, body);

    if (!album) {
      return NextResponse.json({ success: false, message: "album not found" });
    }

    revalidateTag("album");
    revalidateTag("gallery");
    return NextResponse.json({ success: true, message: "album updated" });
  } catch (error) {
    console.log({ error });
    return handleValidationError(error);
  }
}

export async function DELETE(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const albumId = new URL(request.url).searchParams.get("id");

    const album = await Album.findById(albumId).lean();

    if (!album) {
      return NextResponse.json({ success: false, message: "Story not found" });
    }

    const imageIds = album.imageId || [];

    if (imageIds.length > 0) {
      const images = await ImageTable.find({ _id: { $in: imageIds } })
        .select("image")
        .lean();

      await Promise.all(
        images.map(({ image }) => deleteFromCloudinary(image))
      );

      await ImageTable.deleteMany({ _id: { $in: imageIds } });
    }

    await Gallery.findByIdAndUpdate(album.galleryId, {
      $pull: { albumId: album._id },
    });
    await Album.findByIdAndDelete(albumId);

    revalidateTag("album");
    revalidateTag("gallery");
    return NextResponse.json({
      success: true,
      message: "Album and associated data deleted",
    });
  } catch (error) {
    console.log({ error });
    return handleValidationError(error);
  }
}

