import { NextResponse } from "next/server";
import AuthUser from "@/libs/authUser";
import { previewModeBlock } from "@/lib/server/auth";
import { connectToDb } from "@/libs/connectToDb";
import Contact from "@/models/Contact/ContactModel";

export async function GET(request) {
  try {
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDb();

    const url = new URL(request.url);
    const readFilter = url.searchParams.get("read");
    const query =
      readFilter !== null ? { read: readFilter === "true" } : {};

    const submissions = await Contact.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .select("-__v");

    return NextResponse.json({
      success: true,
      data: submissions,
      unreadCount: await Contact.countDocuments({ read: false }),
    });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PUT(request) {
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  // Mark as read
  try {
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await request.json();
    await connectToDb();
    await Contact.findByIdAndUpdate(id, { read: true });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function DELETE(request) {
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    const user = await AuthUser(request);
    if (!user)
      return NextResponse.json(
        { message: "Unauthorised" },
        { status: 401 }
      );

    const { id } = await request.json();
    if (!id)
      return NextResponse.json(
        { message: "ID required" },
        { status: 400 }
      );

    await connectToDb();
    await Contact.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.warn("Contact delete error:", error.message);
    return NextResponse.json(
      { message: "Delete failed" },
      { status: 500 }
    );
  }
}
