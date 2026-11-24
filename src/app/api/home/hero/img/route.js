import { connectToDb } from "@/libs/connectToDb";
import Hero from "@/models/Home/HeroModel";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDb();
    const hero = await Hero.findOne({}, {}, { sort: { createdAt: -1 } }).lean();
    if (!hero) return NextResponse.json({ success: false, message: "No hero yet" }, { status: 404 });
    const selected = hero.selectedPhoto || hero.photos?.[hero.photos.length - 1] || "";
    return NextResponse.json({ success: true, image: { ...hero, selectedPhoto: selected } }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * Update the hero. Only provided fields change. Previously-used hero photos
 * are kept in the list (and in Cloudinary) — nothing is deleted here.
 */
export async function PATCH(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const body = (await request.json()) ?? {};
    const update = {};
    for (const key of ["title", "subtitle", "ctaText", "ctaLink", "focalPoint"]) {
      if (typeof body[key] === "string") update[key] = body[key].trim();
    }
    const hero = await Hero.findOne({}, {}, { sort: { createdAt: -1 } });
    const photos = new Set(hero?.photos || []);
    if (typeof body.selectedPhoto === "string" && body.selectedPhoto) {
      update.selectedPhoto = body.selectedPhoto;
      photos.add(body.selectedPhoto);
    }
    if (Array.isArray(body.photos)) {
      body.photos.filter((p) => typeof p === "string" && p).forEach((p) => photos.add(p));
    }
    update.photos = [...photos];

    const saved = hero
      ? await Hero.findByIdAndUpdate(hero._id, { $set: update }, { new: true })
      : await Hero.create(update);
    revalidateContent();
    return NextResponse.json({ success: true, image: saved }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
