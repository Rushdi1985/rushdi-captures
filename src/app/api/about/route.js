import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import About from "@/models/About/AboutModel";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
connectToDb();

export async function PUT(request, response) {
  try {
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();

    const searchParams = new URL(request.url).searchParams.get("id");
    if (searchParams == "undefined") {
      const data = await About.create(body);
      revalidateTag("about");
      revalidatePath("/dashboard/about");
      return NextResponse.json({ success: true, data }, { status: 200 });
    }

    if (body?.photos) {
      const image = await About.findOne({
        _id: searchParams,
      });

      const aboutImageDelete = await deleteFromCloudinary(image.photos);
    }

    const data = await About.findByIdAndUpdate(searchParams, body);
    revalidateTag("about");
    revalidatePath("/dashboard/about");

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function GET(request, response) {
  try {
    const data = await About.findOne().select("-__v -createdAt -updatedAt");
    revalidateTag("about");
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
