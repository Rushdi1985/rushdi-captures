import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import AuthUser from "@/libs/authUser";
import { previewModeBlock, requireAdmin, isId } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { storyPayload, validateStory } from "@/lib/server/stories";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const byIdOrSlug = (value) =>
  isId(value) ? { $or: [{ _id: value }, { slug: value }] } : { slug: value };

export async function GET(request, { params }) {
  try {
    await connectToDb();
    const story = await Stories.findOne(byIdOrSlug(params.id)).select("-__v").lean();
    if (!story) return NextResponse.json({ success: false, data: null }, { status: 404 });
    if (story.status === "draft" && !(await AuthUser(request))?.payload?.email) {
      return NextResponse.json({ success: false, data: null }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: story }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function PUT(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const story = await Stories.findOne(byIdOrSlug(params.id));
    if (!story) return NextResponse.json({ error: "Story not found" }, { status: 404 });
    const update = storyPayload(await request.json());
    const merged = { ...story.toObject(), ...update };
    const errors = validateStory(merged);
    if (errors.length) return NextResponse.json({ error: errors }, { status: 400 });

    if (update.homeFeatured) await Stories.updateMany({ _id: { $ne: story._id } }, { $set: { homeFeatured: false } });
    if (update.status === "published" && story.status !== "published") update.publishedAt = new Date();
    story.set(update);
    const data = await story.save();
    revalidateContent();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err) {
    if (err?.code === 11000) return NextResponse.json({ error: "A story with this title already exists." }, { status: 409 });
    return handleValidationError(err);
  }
}

/** Deletes the story record only. Its photos stay in the library (never destroyed here). */
export async function DELETE(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const data = await Stories.findOneAndDelete(byIdOrSlug(params.id));
    if (!data) return NextResponse.json({ success: false, message: "Story not found" }, { status: 404 });
    revalidateContent();
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    return handleValidationError(err);
  }
}
