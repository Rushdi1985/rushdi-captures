import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectToDb();
    const body = await request.json();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (body.homeFeatured) {
      await Stories.updateMany({}, { $set: { homeFeatured: false } });
    }
    const story = new Stories(body);

    await story.save();
    revalidateTag("story");
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
export async function GET(request) {

  try {
    const url = new URL(request.url);
    const limitParam = parseInt(url.searchParams.get("limit") || "", 10);
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1);
    const sizeParam = parseInt(url.searchParams.get("size") || "", 10);
    const exceptSlug = url.searchParams.get("exceptSlug") || null;

    await connectToDb();

    const query = exceptSlug ? { slug: { $ne: exceptSlug } } : {};

    const limit =
      Number.isFinite(limitParam) && limitParam > 0 ? limitParam : null;
    const size =
      Number.isFinite(sizeParam) && sizeParam > 0 ? sizeParam : null;
    const skip = size ? (page - 1) * size : 0;
    const effectiveLimit = limit ?? size ?? 0;

    const [count, data] = await Promise.all([
      Stories.countDocuments(query),
      Stories.find(query)
        .select("-__v -updatedAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(effectiveLimit)
        .lean(),
    ]);

    return NextResponse.json({ success: true, data, count }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
