import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import Hero from "@/models/Home/HeroModel";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await connectToDb();

    const latestImage = await Hero.findOne({}, {}, { sort: { createdAt: -1 } }).lean();

    if (latestImage) {
      return NextResponse.json(
        { success: true, image: latestImage },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { success: false, message: "No images found" },
        { status: 404 }
      );
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const { _id, photos = [], ...rest } = body ?? {};
    const uploadedPhotos = Array.isArray(photos)
      ? photos.filter((photo) => typeof photo === "string" && photo.trim())
      : [];

    const existingHero = _id
      ? await Hero.findById(_id)
      : await Hero.findOne({}, {}, { sort: { createdAt: -1 } });

    if (!existingHero && uploadedPhotos.length === 0) {
      return NextResponse.json(
        { success: false, message: "No images provided" },
        { status: 400 }
      );
    }

    const nextPhotos =
      uploadedPhotos.length > 0
        ? uploadedPhotos
        : existingHero?.photos ?? [];

    const photosToDelete =
      existingHero?.photos?.filter((photo) => !nextPhotos.includes(photo)) ??
      [];

    if (photosToDelete.length > 0) {
      await Promise.all(
        photosToDelete.map((photoUrl) => deleteFromCloudinary(photoUrl))
      );
    }

    let image;
    if (existingHero?._id) {
      image = await Hero.findByIdAndUpdate(
        existingHero._id,
        { ...rest, photos: nextPhotos },
        { new: true }
      );
    } else {
      image = await Hero.create({ ...rest, photos: nextPhotos });
      await Hero.deleteMany({ _id: { $ne: image._id } });
    }

    revalidateTag("hero");
    return NextResponse.json({ success: true, image }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
