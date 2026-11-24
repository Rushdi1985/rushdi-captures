import { NextResponse } from "next/server";
import { getStrangers } from "@/lib/server/content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getStrangers();
    return NextResponse.json({ success: true, data: data.photos });
  } catch (error) {
    return NextResponse.json({ success: false, data: [] }, { status: 500 });
  }
}
