import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import ImageTable from "@/models/Gallery/ImageTable";
import { isMockImage } from "@/lib/placeholder";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDb();
    const data = (await ImageTable.find({ featured: true }).select("image title").lean()).filter((p) => !isMockImage(p));
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
