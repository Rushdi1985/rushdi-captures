import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import Gallery from "@/models/Gallery/GalleryModel";
import ImageTable from "@/models/Gallery/ImageTable";
import mongoose from "mongoose";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
connectToDb();

export async function POST(request, response) {
  try {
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
    const count = await Gallery.countDocuments();
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page")) || 1;
    const size = parseInt(url.searchParams.get("size")) || count;

    const galleries = await Gallery.find({})
      .limit(page * size)
      .sort({ createdAt: -1 })
      .populate({
        path: "albumId",
        match: { featured: true },
        populate: {
          path: "imageId",
          match: { featured: true },
          select: "image", // Select the fields you want to retrieve
        },
        // select: "title description", // Select the fields you want to retrieve
      });

    if (!galleries || galleries.length === 0) {
      return NextResponse.json({ success: false, data: [] });
    }

    const galleriesWithAlbums = await Promise.all(
      galleries.map(async (gallery) => {
        if (gallery.albumId.length > 0) {
          return {
            _id: gallery._id,
            title: gallery.title,
            description: gallery.description,
            image: gallery.albumId?.[0].imageId?.[0]?.image || "",
          };
        }

        return {
          _id: gallery._id,
          title: gallery.title,
          description: gallery.description,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count,
      data: galleriesWithAlbums,
    });
  } catch (error) {
    console.error({ error });
    return handleValidationError(error);
  }
}

export async function DELETE(request, response) {
  const session = await mongoose.startSession();
  try {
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
    const albums = await Album.find({ galleryId: galleryId });
    session.startTransaction();
    // Step 3: For each album, delete the associated images
    for (const album of albums) {
      for (const imageId of album.imageId) {
        const images = await ImageTable.find({ _id: imageId });
        for (const image of images) {
          // Step 4: Delete the image from cloudinary

          await deleteFromCloudinary(image.image);
        }
        // Step 5: delete images by ID
        await ImageTable.findByIdAndDelete(imageId);
      }
    }

    // Step 5: Delete all the albums
    await Album.deleteMany({ galleryId: galleryId });

    // Step 6: Finally, delete the gallery itself
    await Gallery.findByIdAndDelete(galleryId);

    revalidateTag("gallery");
    await session.commitTransaction();
    await session.endSession();

    return NextResponse.json({
      success: true,
      message: "gallery and associated data deleted",
    });
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    console.log({ error });
    return handleValidationError(error);
  }
}
export async function PUT(request, response) {
  try {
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
