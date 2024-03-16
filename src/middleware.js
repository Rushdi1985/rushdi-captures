import { jwtVerify } from "jose";
import { NextResponse } from "next/server";

export async function middleware(request) {
  const path = request.nextUrl.pathname;
 
  const isPublicPath = path === "/login";

  try {
    const token = request.cookies.get("token")?.value || "";

    if (!token) {
      throw new Error("Unauthorized");
    }

    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
    const user =await jwtVerify(token, secret);
    if(!user?.payload?.email){
      throw new Error("Session Expired. Please login again");
    }
    return NextResponse.next();

  } catch (error) {
    console.log("middleware error:", error);
    return NextResponse.redirect(
      new URL(
        !path?.includes("/dashboard")
          ? "/login?redirectUrl=/dashboard"
          : `/login?redirectUrl=${path}`,
        request.nextUrl
      )
    );
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
