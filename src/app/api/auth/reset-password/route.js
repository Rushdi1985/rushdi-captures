import { isFixtureMode } from "@/lib/server/auth";
import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectToDb } from "@/libs/connectToDb";
import User from "@/models/User";

export async function POST(request) {
  // Sample-data builds never create accounts, reset passwords or send email.
  if (isFixtureMode()) return NextResponse.json({ error: "Not available in the review preview." }, { status: 404 });
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json(
        { message: "Token and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    // Hash the incoming raw token to compare against DB
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    await connectToDb();

    const user = await User.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: new Date() }, // not expired
    });

    if (!user) {
      return NextResponse.json(
        {
          message:
            "This reset link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    // Hash new password and clear reset token
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    return NextResponse.json({
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.warn("Reset password error:", error.message);
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
