import { connectToDb } from "@/libs/connectToDb";
import Stories from "@/models/Story/StoryModel";

import { NextResponse } from "next/server";
// export const dynamic = "force-dynamic";
// export async function POST(request) {
  //   const body = await request.json();
  
  //   const series = new Series(body);
  //   const image = await series.save();
  //   return NextResponse.json({ success: true }, { status: 200 });
  // }
  export async function GET() {
    try {
      await connectToDb();
    const data = await Stories.findOne({homeFeatured: true}) 
      .select("-__v -createdAt -updatedAt");
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}