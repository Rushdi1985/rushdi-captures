import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
// export const dynamic = "force-dynamic";
connectToDb();
export async function POST(request) {
  try {
    const body = await request.json();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (body.homeFeatured) {
      await Stories.updateMany({ homeFeatured: false });
    }
    const story = new Stories(body);

    const data = await story.save();
    revalidateTag('story')
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
export async function GET(request) {

  try {
    const limit = parseInt(request.nextUrl.searchParams.get("limit"));      
    
    const count = await Stories.countDocuments();
 
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page")) || 1;
    const size = parseInt(url.searchParams.get("size")) || count;
    const exceptSlug = url.searchParams.get("exceptSlug")||null;
    const query = exceptSlug ? { slug: { $ne: exceptSlug } } : {};                
    const data = await Stories.find(query).select("-__v -createdAt -updatedAt").sort({ createdAt: -1 }).limit(limit||page*size); 
    revalidateTag('story')
    return NextResponse.json({ success: true, data, count }, { status: 200 });
  } catch (error) {
    return handleValidationError(error);
  }
}
