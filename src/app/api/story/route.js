import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Stories from "@/models/Story/StoryModel";
import AuthUser from "@/libs/authUser";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { storyPayload, validateStory } from "@/lib/server/stories";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const data = storyPayload(await request.json());
    const errors = validateStory(data);
    if (errors.length) return NextResponse.json({ error: errors }, { status: 400 });
    if (!data.status) data.status = "draft";
    if (data.homeFeatured) await Stories.updateMany({}, { $set: { homeFeatured: false } });
    if (data.status === "published") data.publishedAt = new Date();
    const story = await new Stories(data).save();
    revalidateContent();
    return NextResponse.json({ success: true, data: story }, { status: 200 });
  } catch (err) {
    if (err?.code === 11000) return NextResponse.json({ error: "A story with this title already exists." }, { status: 409 });
    return handleValidationError(err);
  }
}

/** Lists stories. Drafts are only included for a signed-in owner. */
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const section = url.searchParams.get("section");
    const status = url.searchParams.get("status");
    const size = Math.min(parseInt(url.searchParams.get("size") || "100", 10) || 100, 200);
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1);
    const exceptSlug = url.searchParams.get("exceptSlug");

    const isAdmin = !!(await AuthUser(request))?.payload?.email;
    await connectToDb();

    const query = {};
    if (section === "approach") query.section = "approach";
    else if (section === "stories") query.section = { $ne: "approach" };
    if (!isAdmin) query.status = { $ne: "draft" };
    else if (status === "draft" || status === "published") query.status = status === "draft" ? "draft" : { $ne: "draft" };
    if (exceptSlug) query.slug = { $ne: exceptSlug };

    const [count, data] = await Promise.all([
      Stories.countDocuments(query),
      Stories.find(query).select("-__v").sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).lean(),
    ]);
    return NextResponse.json({ success: true, data, count }, { status: 200 });
  } catch (err) {
    return handleValidationError(err);
  }
}
