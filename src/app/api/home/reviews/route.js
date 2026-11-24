import { previewModeBlock } from "@/lib/server/auth";
import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Review from "@/models/Home/ReviewModel";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectToDb();
    const reviews = await Review.find({})
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ success: true, data: reviews });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function POST(request) {
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const auth = await AuthUser(request);

    if (!auth?.payload?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const reqBody = await request.json();
    const { title, text, order, authorName, authorRole, rating } = reqBody;
    const review = await Review.create({
      title,
      text,
      order,
      authorName,
      authorRole,
      rating,
    });
    revalidateTag("home-reviews");

    return NextResponse.json(
      { success: true, data: review },
      { status: 201 }
    );
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function PUT(request) {
  const blocked = previewModeBlock();
  if (blocked) return blocked;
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
        { success: false, message: "Review id is required" },
        { status: 400 }
      );
    }

    const reqBody = await request.json();
    const { title, text, order, authorName, authorRole, rating } = reqBody;
    const review = await Review.findByIdAndUpdate(
      id,
      { title, text, order, authorName, authorRole, rating },
      { new: true, runValidators: true }
    );

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found" },
        { status: 404 }
      );
    }

    revalidateTag("home-reviews");
    return NextResponse.json({ success: true, data: review });
  } catch (error) {
    return handleValidationError(error);
  }
}

export async function DELETE(request) {
  const blocked = previewModeBlock();
  if (blocked) return blocked;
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
        { success: false, message: "Review id is required" },
        { status: 400 }
      );
    }

    const review = await Review.findById(id);

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found" },
        { status: 404 }
      );
    }

    await review.deleteOne();
    revalidateTag("home-reviews");

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleValidationError(error);
  }
}

