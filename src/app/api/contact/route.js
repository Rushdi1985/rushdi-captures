import { NextResponse } from "next/server";
import AuthUser from "@/libs/authUser";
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
    const submissions = await Contact.find({})
      .sort({ createdAt: -1 })
      .limit(100)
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
