import { requireAdmin, isFixtureMode } from "@/lib/server/auth";
import { signUploadParams } from "@/lib/server/cloudinaryAdmin";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Signed upload parameters for logged-in owners (enable with NEXT_PUBLIC_CLOUDINARY_SIGNED=1). */
export async function POST(request) {
  if (isFixtureMode()) return NextResponse.json({ error: "Not available in preview." }, { status: 404 });
  const { error } = await requireAdmin(request);
  if (error) return error;
  try {
    return NextResponse.json({ success: true, data: signUploadParams() });
  } catch {
    return NextResponse.json({ error: "Upload signing is not configured." }, { status: 500 });
  }
}
