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
  const session = await mongoose.startSession();
  try {
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    session.startTransaction();
    const body = await request.json();

    if (body.featured) {
      await Album.updateMany(
        {
          $and: [{ galleryId: body.galleryId }, { featured: true }],
        },
        { $set: { featured: false } }
      );
    }
    const data = await Album.create({
      ...body,
    });

    const updated = await Gallery.findOneAndUpdate(
      { _id: body.galleryId },
      { $push: { albumId: data._id } },
      { new: true }
    );

    await session.commitTransaction();
    await session.endSession();
    revalidateTag("album");
    return NextResponse.json({ success: true, data });
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    return handleValidationError(error);
  }
}

export async function GET(request, response) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    const count = await Album.countDocuments();

    const query = id !== "undefined" && id ? { galleryId: id } : {};

    const page = parseInt(url.searchParams.get("page")) || 1;
    const size = parseInt(url.searchParams.get("size")) || count;

    const albums = await Album.find(query)
      .limit(size)
      .skip((page - 1) * size)
      .select("-__v -createdAt -updatedAt")
      .sort({ createdAt: -1 })
      .populate({
        path: "imageId",
        match: { featured: true },
        select: "image", // Select the fields you want to retrieve
      });

    if (albums) {
      const data = albums.map((album) => {
        return {
          _id: album._id,
          title: album.title,
          description: album.description,
          featured: album.featured,
          image: album?.imageId[0]?.image || "",
        };
      });
      const galleryTitle = await Gallery.findById({ _id: id }).select("title");

      revalidateTag("album");
      return NextResponse.json({
        success: true,
        data,
        galleryTitle: galleryTitle?.title,
        count,
      });
    }

    return NextResponse.json({
      success: false,
      galleryTitle: galleryTitle?.title,
      data: [],
    });
  } catch (error) {
    console.log({ error });
    return handleValidationError(error);
  }
}

export async function PUT(request, response) {
  const session = await mongoose.startSession();
  try {
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    session.startTransaction();
    const albumId = new URL(request.url).searchParams.get("updateId");
    const galleryId = new URL(request.url).searchParams.get("galleryId");
    const body = await request.json();
    if (body.featured) {
      const result = await Album.updateMany(
        {
          $and: [{ galleryId: galleryId }, { featured: { $eq: true } }],
        },
        { $set: { featured: false } }
      );
    }

    const album = await Album.findByIdAndUpdate(albumId, body);

    if (!album) {
      return NextResponse.json({ success: false, message: "album not found" });
    }

    revalidateTag("album");
    revalidateTag("gallery");
    await session.commitTransaction();
    await session.endSession();
    return NextResponse.json({ success: true, message: "album updated" });
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    console.log({ error });
    return handleValidationError(error);
  }
}

export async function DELETE(request, response) {
  const session = await mongoose.startSession();
  try {
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const albumId = new URL(request.url).searchParams.get("id");
    session.startTransaction();
    // Step 1: Fetch the story based on its ID
    const albums = await Album.findById(albumId);

    if (!albums) {
      return NextResponse.json({ success: false, message: "Story not found" });
    }

    // Step 2: For each album, delete the associated images

    for (const imageId of albums.imageId) {
      const images = await ImageTable.find({ _id: imageId });
      for (const image of images) {
        // Step 4: Delete the image from cloudinary

        await deleteFromCloudinary(image.image);
      }
      // Step 3: delete images by ID
      await ImageTable.findByIdAndDelete(imageId);
    }

    // Step 4: Delete all the albums
    await Album.findByIdAndDelete(albumId);
    revalidateTag("album");
    revalidateTag("gallery");
    await session.commitTransaction();
    await session.endSession();
    return NextResponse.json({
      success: true,
      message: "Album and associated data deleted",
    });
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    console.log({ error });
    return handleValidationError(error);
  }
}
