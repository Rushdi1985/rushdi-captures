import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const res = new NextResponse(
      JSON.stringify({
        message: "Logout successful",
        success: true,
      })
    );
    res.cookies.set({
      name:"token",
      expires: new Date(0),
      value:""
    });
    return res;
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
