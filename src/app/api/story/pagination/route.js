import { connectToDb } from "@/libs/connectToDb";
import Portfolio from "@/models/Story/StoryModel";
import { NextResponse } from "next/server";

export async function GET(req) {
  const url = new URL(req.url);

  await connectToDb();

  try {
    const page = parseInt(url.searchParams.get("page"));
    const size = parseInt(url.searchParams.get("size"));
    const count = await Portfolio.countDocuments();
    const data = await Portfolio.find({})
      .limit(size)
      .skip((page - 1) * size)
      .select("-__v -createdAt -updatedAt").sort({ createdAt: -1 });

    return NextResponse.json({
      count,
      data,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
