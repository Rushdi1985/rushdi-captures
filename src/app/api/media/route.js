import { connectToDb } from "@/libs/connectToDb";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { buildLibrary, findUsages } from "@/lib/server/usage";
import { deleteAssetPermanently } from "@/lib/server/cloudinaryAdmin";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  try {
    await connectToDb();
    const url = new URL(request.url);
    const usageOf = url.searchParams.get("usage");
    if (usageOf) return NextResponse.json({ success: true, usages: await findUsages(usageOf) });
    return NextResponse.json({ success: true, data: await buildLibrary() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * Permanently delete a photo file. Allowed only when nothing uses it — the
 * owner must first remove it from galleries/stories/etc. This is the single,
 * explicit, confirmed path that can destroy a Cloudinary asset.
 */
export async function DELETE(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const { url, confirm } = await request.json();
    if (!url || confirm !== "DELETE") {
      return NextResponse.json({ error: "Confirmation required." }, { status: 400 });
    }
    const usages = await findUsages(url);
    if (usages.length) {
      return NextResponse.json(
        { error: "This photo is still used on the site.", usages },
        { status: 409 }
      );
    }
    const result = await deleteAssetPermanently(url);
    return NextResponse.json({ success: true, result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
