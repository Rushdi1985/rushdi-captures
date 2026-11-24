import { isFixtureMode } from "@/lib/server/auth";
import { authKey } from "@/lib/authKey";
import { connectToDb } from "@/libs/connectToDb";
import User from "@/models/User";
import bcryptjs from "bcryptjs";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";

export async function POST(request) {
  // Sample-data builds have no real accounts; use "Enter preview dashboard".
  if (isFixtureMode()) {
    return NextResponse.json({ message: "This is a review preview — use “Enter preview dashboard” below." }, { status: 401 });
  }
  try {
    await connectToDb();
    const reqBody = await request.json();
    const { email, password } = reqBody;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "User doesn't exist" },
        { status: 404 }
      );
    }
    // Check if the password is valid
    const validPassword = await bcryptjs.compare(password, user.password);

    if (!validPassword) {
      return NextResponse.json({ error: "Invalid Password" }, { status: 401 });
    }

    // Create token data
    const tokenData = {
      id: user._id,
      username: user.username,
      email: user.email,
    };

    // Create token
    const secret = authKey();
    const alg = "HS256";
    const token = await new SignJWT(tokenData)
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secret);
    const response = NextResponse.json(
      {
        message: "Login Successful",
        success: true,
      },
      { status: 202 }
    );
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
      path: "/",
    });
    return response;
  } catch (error) {
    console.log({ error });
    return NextResponse.json(
      { message: "Invalid email or password" },
      { status: 401 }
    );
  }
}
