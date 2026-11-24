import nodemailer from "nodemailer";
import { escapeHtml } from "@/lib/text";
import { INQUIRY_TYPES } from "@/lib/inquiry";

// Inquiries are delivered to a recipient fixed on the SERVER
// (CONTACT_RECIPIENT). Visitors can never choose or add recipients.
export const DEFAULT_RECIPIENT = "rushdi.ashique@gmail.com";

export function inquiryRecipient() {
  const configured = (process.env.CONTACT_RECIPIENT || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured) ? configured : DEFAULT_RECIPIENT;
}

let transporterOverride = null;
/** Tests inject a fake transport; production uses Gmail SMTP credentials. */
export function setTransportForTests(transport) {
  transporterOverride = transport;
}

function transport() {
  if (transporterOverride) return transporterOverride;
  // Preview mode and locked local development never send real email.
  if (
    process.env.EMAIL_TRANSPORT === "json" ||
    process.env.DATA_MODE === "fixtures" ||
    (process.env.NODE_ENV === "development" && process.env.ALLOW_DEV_WRITES !== "true")
  ) {
    return nodemailer.createTransport({ jsonTransport: true });
  }
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.NODEMAILER_EMAIL, pass: process.env.NODEMAILER_PW },
  });
}

export function buildInquiryEmail(inquiry, { siteName = "Rushdi Captures" } = {}) {
  const type = INQUIRY_TYPES[inquiry.type] || INQUIRY_TYPES.general;
  const rows = [
    ["Type", type],
    ["Name", inquiry.name],
    ["Email", inquiry.email],
    inquiry.phone ? ["Phone", inquiry.phone] : null,
    inquiry.sessionSlug ? ["Session", inquiry.sessionSlug] : null,
  ].filter(Boolean);

  const text = [
    `New ${type.toLowerCase()} from the website`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    inquiry.message,
    inquiry.estimateSummary ? `\n--- Estimate the visitor saw ---\n${inquiry.estimateSummary}` : "",
  ].join("\n");

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#1c1712">
<h2 style="font-weight:normal">New ${escapeHtml(type.toLowerCase())} from ${escapeHtml(siteName)}</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#7a6e63">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
    .join("")}</table>
<p style="white-space:pre-wrap;border-left:3px solid #b5553c;padding-left:12px">${escapeHtml(inquiry.message)}</p>
${inquiry.estimateSummary ? `<p style="white-space:pre-wrap;color:#7a6e63">${escapeHtml(inquiry.estimateSummary)}</p>` : ""}
<p style="color:#7a6e63;font-size:12px">Reply to this email to answer ${escapeHtml(inquiry.name)} directly.</p>
</body></html>`;

  return {
    from: process.env.NODEMAILER_EMAIL || inquiryRecipient(),
    to: inquiryRecipient(),
    replyTo: inquiry.email,
    subject: `[Website] ${type}: ${inquiry.subject || inquiry.name}`.slice(0, 180),
    text,
    html,
  };
}

export async function sendInquiryNotification(inquiry) {
  const message = buildInquiryEmail(inquiry);
  await transport().sendMail(message);
  return message;
}
