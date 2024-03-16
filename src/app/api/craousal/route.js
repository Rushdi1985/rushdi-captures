import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import ImageTable from "@/models/Gallery/ImageTable";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function GET(request, response) {
  try {
    connectToDb();
    const data = await ImageTable.find({ featured: true }).select("image");
    revalidateTag("imageTable");
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
