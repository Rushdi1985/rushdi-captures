import { NextResponse } from "next/server";
import { connectToDb } from "@/libs/connectToDb";
import Settings from "@/models/Settings/SettingsModel";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { sanitizeText } from "@/lib/siteText";
import { isSafeExternalUrl, parsePonxiaUrl } from "@/lib/booking";

export const dynamic = "force-dynamic";

const STRING_FIELDS = ["phone", "email", "location", "instagram", "facebook", "linkedin", "seoTitle", "seoDesc"];

export async function GET() {
  try {
    await connectToDb();
    // Read-only: never creates documents on GET.
    const settings = await Settings.findOne({}).lean();
    return NextResponse.json({ success: true, data: settings || {} });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    const body = await request.json();
    const update = {};
    for (const key of STRING_FIELDS) {
      if (typeof body[key] === "string") update[key] = body[key].trim().slice(0, 300);
    }
    for (const key of ["instagram", "facebook", "linkedin"]) {
      if (update[key] && !isSafeExternalUrl(update[key])) {
        return NextResponse.json({ error: `The ${key} link must start with https://` }, { status: 400 });
      }
    }
    if (typeof body.bookingActive === "boolean") update.bookingActive = body.bookingActive;
    if (typeof body.bookingUrl === "string") {
      const url = body.bookingUrl.trim();
      if (url && !isSafeExternalUrl(url)) {
        return NextResponse.json({ error: "The booking link must start with https://" }, { status: 400 });
      }
      update.bookingUrl = url;
    }
    if (typeof body.consultationUrl === "string") {
      const url = body.consultationUrl.trim();
      if (url && !parsePonxiaUrl(url)) {
        return NextResponse.json(
          { error: "The consultation link must be a Ponxia booking page (https://app.ponxia.com/u/…)." },
          { status: 400 }
        );
      }
      update.consultationUrl = url;
    }
    await connectToDb();
    if (body.text && typeof body.text === "object") {
      // Merge per group so saving one screen's text never wipes another's.
      const existing = (await Settings.findOne({}).lean())?.text || {};
      const incoming = sanitizeText(body.text);
      const merged = { ...existing };
      for (const [group, fields] of Object.entries(incoming)) merged[group] = { ...(existing[group] || {}), ...fields };
      update.text = merged;
    }

    const settings = await Settings.findOneAndUpdate({}, { $set: update }, { new: true, upsert: true });
    revalidateContent();
    return NextResponse.json({ success: true, data: settings });
  } catch {
    return NextResponse.json({ success: false, error: "Settings could not be saved." }, { status: 500 });
  }
}
