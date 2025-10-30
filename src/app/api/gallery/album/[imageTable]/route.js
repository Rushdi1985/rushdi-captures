import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Album from "@/models/Gallery/AlbumModel";
import ImageTable from "@/models/Gallery/ImageTable";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    await connectToDb();
    const albumFilter =
      params?.imageTable && params.imageTable !== "undefined"
        ? { albumId: params.imageTable }
        : {};

    const [images, albumTitle] = await Promise.all([
      ImageTable.find(albumFilter)
        .sort({ featured: -1, createdAt: -1 })
        .select("-__v -createdAt -updatedAt")
        .lean(),
      params?.imageTable
        ? Album.findById(params.imageTable).select("title").lean()
        : null,
    ]);

    return NextResponse.json({
      success: true,
      data: images,
      albumTitle: albumTitle?.title,
    });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function POST(request, { params }) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const albumId = params.imageTable;
    const bodyData = await request.json();
    const { image: imageUrls = [], ...body } = bodyData;
    const featured = Boolean(body.featured);

    if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
      return NextResponse.json(
        { success: false, message: "No images provided" },
        { status: 400 }
      );
    }

    if (featured) {
      await ImageTable.updateMany(
        { albumId, featured: true },
        { $set: { featured: false } }
      );
    }

    const payload = imageUrls.map((imageUrl) => ({
      ...body,
      image: imageUrl,
      albumId,
      featured,
    }));

    const createdImages = await ImageTable.insertMany(payload, {
      ordered: true,
    });

    await Album.findByIdAndUpdate(albumId, {
      $push: { imageId: { $each: createdImages.map((img) => img._id) } },
    });

    revalidateTag("imageTable");
    revalidateTag("album");
    revalidateTag("gallery");

    return NextResponse.json({ success: true, data: createdImages });
  } catch (err) {
    console.error({ err });
    return handleValidationError(err);
  }
}

export async function PUT(request) {
  try {
    await connectToDb();
    const authResult = await AuthUser(request);
    const userEmail = authResult?.payload?.email;

    if (!userEmail) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const imageUrl = new URL(request.url).searchParams.get("id");
    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: "Image identifier missing" },
        { status: 400 }
      );
    }

    const updatedResult = await ImageTable.findOneAndUpdate(
      { image: imageUrl },
      { featured: true },
      { new: true }
    );

    if (!updatedResult) {
      return NextResponse.json(
        { success: false, message: "Image not found" },
        { status: 404 }
      );
    }

    await ImageTable.updateMany(
      {
        albumId: updatedResult.albumId,
        _id: { $ne: updatedResult._id },
        featured: true,
      },
      { $set: { featured: false } }
    );

    revalidateTag("album");
    revalidateTag("imageTable");
    revalidateTag("gallery");

    return NextResponse.json({ success: true, data: updatedResult });
  } catch (error) {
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

    const imageUrl = new URL(request.url).searchParams.get("id");

    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: "Image identifier missing" },
        { status: 400 }
      );
    }

    const imageDoc = await ImageTable.findOne({ image: imageUrl });
    if (!imageDoc) {
      return NextResponse.json({ success: false, message: "Image not found" });
    }

    await Album.findByIdAndUpdate(imageDoc.albumId, {
      $pull: { imageId: imageDoc._id },
    });

    await ImageTable.deleteOne({ _id: imageDoc._id });
    await deleteFromCloudinary(imageUrl);

    if (imageDoc.featured) {
      await ImageTable.findOneAndUpdate(
        { albumId: imageDoc.albumId },
        { featured: true },
        { sort: { featured: -1, createdAt: -1 } }
      );
    }

    revalidateTag("album");
    revalidateTag("imageTable");
    revalidateTag("gallery");

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleValidationError(err);
  }
}

