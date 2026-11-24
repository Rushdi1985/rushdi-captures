import { isFixtureMode } from "@/lib/server/auth";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectToDb } from "@/libs/connectToDb";
import User from "@/models/User";
const nodemailer = require("nodemailer");

export async function POST(request) {
  // Sample-data builds never create accounts, reset passwords or send email.
  if (isFixtureMode()) return NextResponse.json({ error: "Not available in the review preview." }, { status: 404 });
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    await connectToDb();
    const user = await User.findOne({ email });

    // Always return the same response — never reveal
    // whether the email exists in the database
    const safeResponse = NextResponse.json({
      message: "If that email is registered, a reset link has been sent.",
    });

    if (!user) return safeResponse;

    // Generate a secure random token (raw = sent in email)
    const rawToken = crypto.randomBytes(32).toString("hex");

    // Store a SHA-256 hash in DB (so raw token in email
    // is useless even if DB is compromised)
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    user.resetToken = hashedToken;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    // Build reset URL
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "https://www.rushdicaptures.com";
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    // Send email — use exact same transporter as send-mail/route.js
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.NODEMAILER_EMAIL,
        pass: process.env.NODEMAILER_PW,
      },
    });

    await transporter.sendMail({
      from: process.env.NODEMAILER_EMAIL,
      to: email,
      subject: "Password Reset — Rushdi Ashique Admin",
      html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#111010;
          font-family:'Open Sans',Arial,sans-serif;">
          <div style="max-width:480px;margin:40px auto;
            background:#EAE4DB;padding:48px 40px;">

            <div style="text-align:center;padding-bottom:28px;
              margin-bottom:28px;
              border-bottom:1px solid rgba(32,26,18,0.12);">
              <span style="font-family:Georgia,'Times New Roman',serif;
                font-size:26px;font-weight:300;color:#201C16;
                letter-spacing:2px;">Rushdi Ashique</span>
              <p style="font-size:8px;letter-spacing:4px;
                text-transform:uppercase;color:#9E7A42;margin:6px 0 0;">
                Admin Portal
              </p>
            </div>

            <p style="font-size:14px;color:rgba(32,26,18,0.6);
              line-height:1.75;margin:0 0 24px;">
              You requested a password reset for your admin account.
              Click the link below to set a new password.
              This link expires in <strong>1 hour</strong>.
            </p>

            <a href="${resetUrl}"
              style="display:inline-block;padding:13px 28px;
              background:#24201A;color:#EAE4DB;
              text-decoration:none;font-size:11px;
              letter-spacing:2px;text-transform:uppercase;">
              Reset Password
            </a>

            <p style="margin-top:28px;font-size:12px;
              color:rgba(32,26,18,0.4);line-height:1.7;">
              If you did not request this, you can safely ignore
              this email. Your password will not change.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    return safeResponse;
  } catch (error) {
    console.warn("Forgot password error:", error.message);
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
