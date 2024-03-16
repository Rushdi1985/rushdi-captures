import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import ImageTable from "@/models/Gallery/ImageTable";
import mongoose from "mongoose";

import { revalidateTag } from "next/cache";

import { NextResponse } from "next/server";
connectToDb();
export async function GET(request, { params }) {
  try {
    const query =
      params?.imageTable !== "undefined" ? { albumId: params.imageTable } : {};

    const data = await ImageTable.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .select("-__v -createdAt -updatedAt");
    const albumTitle = await Album.findOne({ _id: params.imageTable }).select(
      "title"
    );
    return NextResponse.json({
      success: true,
      data,
      albumTitle: albumTitle?.title,
    });
  } catch (err) {
    return handleValidationError(err);
  }
}
export async function POST(request, { params }) {
  const session = await mongoose.startSession();  
  try {
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    session.startTransaction(); 
    const bodyData = await request.json();
    const { image, ...body } = bodyData;

    const createdImages = [];

    for (const imageUrl of image) {
      const featured = body.featured;
      if (!!featured) {
        const individualAlbumImage = await ImageTable.find({
          $and: [{ featured: true }, { albumId: params.imageTable }],
        });

        // Check if there are documents to update
        if (individualAlbumImage.length > 0) {
          // Extract ids from the found documents
          const documentIds = individualAlbumImage.map((doc) => doc._id);

          // Update documents to set 'featured' to false
          await ImageTable.updateMany(
            { _id: { $in: documentIds } },
            { $set: { featured: false } }
          );
        }
      }

      const data = await ImageTable.create({
        ...body,
        image: imageUrl,
        albumId: params.imageTable,
      });

      const updated = await Album.findOneAndUpdate(
        { _id: params.imageTable },
        { $push: { imageId: data._id } },
        { new: true }
      );

      createdImages.push(data);
      revalidateTag("imageTable");
      revalidateTag("album");
      revalidateTag("gallery");
      await session.commitTransaction();  
      await session.endSession();
    }

    return NextResponse.json({ success: true, data: createdImages });
  } catch (err) {
    await session.abortTransaction();
    await session.endSession(); 
    console.error({ err });
    return handleValidationError(err);
  }
}

export async function PUT(request) {
  const queryParam = new URL(request.url).searchParams.get("id");

  try {
    const authResult = await AuthUser(request);
    const userEmail = authResult?.payload?.email;

    if (!userEmail) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updatedResult = await ImageTable.findOneAndUpdate(
      {
        image: queryParam,
      },
      {
        featured: true,
      },
      {
        new: true,
      }
    );
    const data = await ImageTable.updateMany(
      {
        $and: [
          { albumId: updatedResult?.albumId },
          { featured: true },
          { image: { $ne: queryParam } },
        ],
      },
      { $set: { featured: false } }
    );

    revalidateTag("album");
    revalidateTag("imageTable");
    revalidateTag("gallery");

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function DELETE(request) {
  const query = new URL(request.url).searchParams.get("id");
  const session = await mongoose.startSession();
  try {
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    session.startTransaction();
    const singleItem = await ImageTable.findOne({
      image: query,
    });
    const pullFromAlbum = await Album.findOneAndUpdate(
      { imageId: singleItem._id },
      { $pull: { imageId: singleItem._id } },
      { new: true }
    );
    if (pullFromAlbum) {
      const isFeatured = await ImageTable.findOne({
        $and: [{ featured: true }, { image: query }],
      });

      if (isFeatured) {
        await ImageTable.updateOne({ featured: false }, { featured: true });
      }
      const data = await ImageTable.deleteOne({
        image: query,
      });

      await deleteFromCloudinary(query);
      revalidateTag("album");
      revalidateTag("imageTable");
      revalidateTag("gallery");

      return NextResponse.json({ success: true, data });
    }
    await session.commitTransaction();
    await session.endSession();
    return NextResponse.json({ success: false, message: "Image not found" });
  } catch (err) {
    await session.abortTransaction();
    await session.endSession();
    return handleValidationError(err);
  }
}
