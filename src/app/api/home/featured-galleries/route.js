import { connectToDb } from "@/libs/connectToDb";
import Stories from "@/models/Story/StoryModel";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Legacy endpoint (returns the featured *story*).
export async function GET() {
  try {
    await connectToDb();
    const data = await Stories.findOne({ homeFeatured: true, status: { $ne: "draft" } }).select("-__v").lean();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
