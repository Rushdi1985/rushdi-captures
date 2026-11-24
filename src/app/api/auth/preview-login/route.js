import { authKey } from "@/lib/authKey";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";
import { previewLoginAllowed } from "@/lib/server/auth";

// Preview-only sign-in (DATA_MODE=fixtures, never in production builds unless
// explicitly allowed). Lets the owner explore the dashboard against in-memory
// sample data without real credentials or a database.
export async function POST() {
  if (!previewLoginAllowed() || !process.env.TOKEN_SECRET) {
    return NextResponse.json({ error: "Not available." }, { status: 404 });
  }
  const token = await new SignJWT({ id: "u-preview", username: "Preview", email: "preview@rushdicaptures.local", preview: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(authKey());
  const res = NextResponse.json({ success: true });
  res.cookies.set("token", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return res;
}

export async function GET() {
  return NextResponse.json({ available: previewLoginAllowed() && !!process.env.TOKEN_SECRET });
}
