import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import About from "@/models/About/AboutModel";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const EDITABLE = ["text", "shortBio", "photos", "photoAlt", "process"];

/**
 * Update the About content. Only fields present in the body are changed.
 * This route NEVER deletes images: changing the biography leaves the portrait
 * untouched, and replacing the portrait keeps the old file in the library
 * (fix for the "saving the bio deletes the About photo" defect, REL-01).
 */
export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const body = await request.json();
    const update = {};
    for (const key of EDITABLE) {
      if (Object.prototype.hasOwnProperty.call(body, key)) update[key] = body[key];
    }
    if (update.process && !Array.isArray(update.process)) delete update.process;

    const existing = await About.findOne();
    let data;
    if (existing) {
      data = await About.findByIdAndUpdate(existing._id, { $set: update }, { new: true, runValidators: true });
    } else {
      data = await About.create(update);
    }
    revalidateContent();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function GET() {
  try {
    await connectToDb();
    const data = await About.findOne().select("-__v").lean();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err) {
    return handleValidationError(err);
  }
}
