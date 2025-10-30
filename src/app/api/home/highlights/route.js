import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { deleteFromCloudinary } from "@/libs/deleteFromCloudinary";
import { handleValidationError } from "@/libs/validationError";
import Highlight from "@/models/Home/HighlightModel";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectToDb();
    const highlights = await Highlight.find({})
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ success: true, data: highlights });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function POST(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);

    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const highlight = await Highlight.create(body);
    revalidateTag("home-highlights");

    return NextResponse.json(
      { success: true, data: highlight },
      { status: 201 }
    );
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function PUT(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);

    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Highlight id is required" },
        { status: 400 }
      );
    }

    const payload = await request.json();
    const existingHighlight = await Highlight.findById(id);

    if (!existingHighlight) {
      return NextResponse.json(
        { success: false, message: "Highlight not found" },
        { status: 404 }
      );
    }

    if (
      payload.image &&
      payload.image !== existingHighlight.image &&
      existingHighlight.image
    ) {
      await deleteFromCloudinary(existingHighlight.image);
    }

    const highlight = await Highlight.findByIdAndUpdate(
      id,
      {
        ...payload,
      },
      { new: true }
    );

    revalidateTag("home-highlights");
    return NextResponse.json({ success: true, data: highlight });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function DELETE(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);

    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Highlight id is required" },
        { status: 400 }
      );
    }

    const highlight = await Highlight.findById(id);

    if (!highlight) {
      return NextResponse.json(
        { success: false, message: "Highlight not found" },
        { status: 404 }
      );
    }

    if (highlight.image) {
      await deleteFromCloudinary(highlight.image);
    }

    await highlight.deleteOne();
    revalidateTag("home-highlights");

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleValidationError(error);
  }
}

