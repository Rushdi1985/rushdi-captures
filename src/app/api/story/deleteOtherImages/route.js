import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { NextResponse } from "next/server";

/** Removes a photo from a legacy story's gallery. The file itself is kept. */
export async function DELETE(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const slug = new URL(request.url).searchParams.get("title");
    const body = await request.json();
    const data = await Stories.findOneAndUpdate({ slug }, { $pull: { otherPhotos: body } }, { new: true });
    if (!data) return NextResponse.json({ success: false, message: "Story not found" }, { status: 404 });
    revalidateContent();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err) {
    return handleValidationError(err);
  }
}
