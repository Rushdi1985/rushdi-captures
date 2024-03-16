import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import Hero from "@/models/Home/HeroModel";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET(request) {
  try {
    await connectToDb();

    const latestImage = await Hero.findOne({}, {}, { sort: { createdAt: -1 } });

    if (latestImage) {
      revalidateTag("hero");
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
    if (body?.photos) {
      const latestImage = await Hero.findOne(body?._id);        
      if(latestImage?.photos?.length > 0){
        await deleteFromCloudinary(latestImage?.photos.join(''));
        await Hero.deleteMany({})
      }

      const image = await Hero.create(body);  
      revalidateTag("hero");
      return NextResponse.json({ success: true, image }, { status: 200 });
    }
    return NextResponse.json(
      { success: false, message: "No images found" },       
    )

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
