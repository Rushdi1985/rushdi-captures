import { NextResponse } from "next/server";
import { connectToDb } from "@/libs/connectToDb";
import Contact from "@/models/Contact/ContactModel";
import { validateInquiry } from "@/lib/inquiry";
import { sendInquiryNotification } from "@/lib/server/mailer";
import { clientIp, rateLimit } from "@/lib/server/rateLimit";
import { isFixtureMode, isDevLocked } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/**
 * Public inquiry endpoint.
 * - Recipient is fixed server-side (CONTACT_RECIPIENT) — never taken from the request.
 * - No CC/BCC to the submitter (the old route could be abused as a mail relay).
 * - All user content is escaped in the HTML email.
 * - The inquiry is saved BEFORE sending, so nothing is lost if email fails.
 * - Honeypot + minimum fill time + per-IP/email throttling.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (body?.company) {
    return NextResponse.json({ success: true, message: "Thank you." }, { status: 200 });
  }
  const startedAt = Number(body?.startedAt);
  if (Number.isFinite(startedAt) && Date.now() - startedAt < 2500) {
    return NextResponse.json({ success: false, message: "Please take a moment and try again." }, { status: 429 });
  }

  const { ok, errors, value } = validateInquiry(body);
  if (!ok) {
    return NextResponse.json({ success: false, errors, message: "Please check the highlighted fields." }, { status: 400 });
  }

  const ip = clientIp(request);
  const byIp = rateLimit(`ip:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 });
  const byEmail = rateLimit(`email:${value.email}`, { limit: 3, windowMs: 10 * 60 * 1000 });
  if (!byIp.allowed || !byEmail.allowed) {
    return NextResponse.json(
      { success: false, message: "Too many messages in a short time. Please try again a little later." },
      { status: 429, headers: { "Retry-After": String(Math.max(byIp.retryAfter, byEmail.retryAfter)) } }
    );
  }

  let saved = null;
  if (!isFixtureMode() && !isDevLocked()) {
    try {
      await connectToDb();
      saved = await Contact.create({ ...value, emailStatus: "pending" });
    } catch (err) {
      console.warn("Inquiry save failed:", err?.message);
    }
  }

  let emailStatus = "sent";
  try {
    await sendInquiryNotification(value);
  } catch (err) {
    emailStatus = "failed";
    console.warn("Inquiry email failed:", err?.message);
  }

  if (saved) {
    try {
      await Contact.updateOne({ _id: saved._id }, { $set: { emailStatus } });
    } catch {
      /* status is informational */
    }
  }

  if (!saved && emailStatus === "failed") {
    return NextResponse.json(
      { success: false, message: "Sorry — your message couldn’t be delivered. Please email or call instead." },
      { status: 502 }
    );
  }
  if (isFixtureMode()) {
    return NextResponse.json({ success: true, preview: true, message: "Review preview: the form works, but nothing was sent." }, { status: 200 });
  }
  return NextResponse.json({ success: true, message: "Message received." }, { status: 200 });
}
