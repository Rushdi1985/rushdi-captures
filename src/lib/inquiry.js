// Shared validation for the public inquiry form (client + server).

export const INQUIRY_TYPES = {
  general: "General inquiry",
  consultation: "Free consultation",
  session: "Session request",
};

export const LIMITS = { name: 120, email: 254, phone: 40, subject: 160, message: 5000, summary: 2000 };

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function validateInquiry(input = {}) {
  const errors = {};
  const clean = {
    name: String(input.name ?? "").trim(),
    email: String(input.email ?? "").trim().toLowerCase(),
    phone: String(input.phone ?? "").trim(),
    subject: String(input.subject ?? "").trim(),
    message: String(input.message ?? "").trim(),
    type: INQUIRY_TYPES[input.type] ? input.type : "general",
    sessionSlug: String(input.sessionSlug ?? "").trim().slice(0, 100).replace(/[^a-z0-9-]/gi, ""),
    estimateSummary: String(input.estimateSummary ?? "").trim().slice(0, LIMITS.summary),
  };

  if (!clean.name) errors.name = "Please tell me your name.";
  else if (clean.name.length > LIMITS.name) errors.name = "That name is too long.";

  if (!clean.email) errors.email = "Please add your email so I can reply.";
  else if (clean.email.length > LIMITS.email || !EMAIL_RE.test(clean.email))
    errors.email = "That email address doesn’t look right.";

  if (clean.phone.length > LIMITS.phone) errors.phone = "That phone number is too long.";
  if (clean.subject.length > LIMITS.subject) errors.subject = "Please shorten the subject.";

  if (!clean.message) errors.message = "Please write a short message.";
  else if (clean.message.length > LIMITS.message) errors.message = "Please shorten your message.";

  // Reject header-injection attempts in single-line fields.
  for (const key of ["name", "email", "subject", "phone"]) {
    if (/[\r\n]/.test(clean[key])) errors[key] = "Line breaks aren’t allowed here.";
  }

  if (!clean.subject) clean.subject = INQUIRY_TYPES[clean.type];

  return { ok: Object.keys(errors).length === 0, errors, value: clean };
}
