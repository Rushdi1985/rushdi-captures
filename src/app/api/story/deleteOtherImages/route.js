import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import mongoose from "mongoose";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function DELETE(request) {
  const session = await mongoose.startSession();
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const slug = new URL(request.url).searchParams.get("title");                                       
    const body = await request.json();
    session.startTransaction();
    const data = await Stories.findOneAndUpdate(
        { slug: slug },
        {
            $pull: { otherPhotos: body },
        },
        { new: true }
      );
      
      if (!data) {
          return NextResponse.json({
              success: false,
              message: "Stories not found",
            });
        };
        await deleteFromCloudinary(body);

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
