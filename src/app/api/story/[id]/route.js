import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import mongoose from "mongoose";

import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
connectToDb();
export async function GET(request, { params }) {
  try {
    const titleToSearch = params.id;
    const data = await Stories.findOne({
      slug: { $eq: titleToSearch },
    }).select("-__v -createdAt -updatedAt");

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message,
      },
      { status: 400 }
    );
  }
}
export async function PUT(request, { params }) {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    if (body.homeFeatured) {
      await Stories.updateMany({}, { $set: { homeFeatured: false } });
    }

    const story = await Stories.findByIdAndUpdate(params.id, body, {
      new: true,
    });
    story.slug = body.title;
    const data = await story.save();
    // revalidatePath(`/story/title/${params.id}`);
    // revalidatePath(`/story`);
    await session.commitTransaction();
    await session.endSession(); 
    revalidateTag("story");
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    await session.abortTransaction(); 
    await session.endSession(); 
    return handleValidationError(error);
  }
}

export async function DELETE(request, { params }) {
  const session = await mongoose.startSession();              
  try {
    session.startTransaction();
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const getData = await Stories.findById(params.id);
    if (!getData) {
      return NextResponse.json({
        success: false,
        message: "Stories not found",
      });
    }
    let images = [];
    images.push(getData.featured1, getData.featured2, getData.featured3);
    if (!getData.otherPhotos.includes("")) {
      images = [...images, ...getData.otherPhotos];
    }
    const filterArray = images.filter(
      (item) => item !== null && item !== undefined && item !== ""
    );

    for (const image of filterArray) {
      await deleteFromCloudinary(image);
    }

    const data = await Stories.findByIdAndDelete(params.id);
    if (getData?.homeFeatured) {
      await Stories.updateOne(
        { homeFeatured: false },
        { $set: { homeFeatured: false } }
      );
    }
    await session.commitTransaction();  
    await session.endSession();
    revalidateTag("story");
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    await session.abortTransaction();
    await session.endSession(); 
    return handleValidationError(error);
  }
}
