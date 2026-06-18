import { NextResponse } from "next/server";
import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import Settings from "@/models/Settings/SettingsModel";

export async function GET() {
  try {
    await connectToDb();
    let settings = await Settings.findOne({});
    if (!settings) {
      settings = await Settings.create({});
    }
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const auth = await AuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    await connectToDb();
    const settings = await Settings.findOneAndUpdate(
      {},
      { $set: body },
      { new: true, upsert: true }
    );
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
