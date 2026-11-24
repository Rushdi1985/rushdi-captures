import { describe, it, expect, vi, beforeEach } from "vitest";

// ---- shared mocks ---------------------------------------------------------
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("@/libs/connectToDb", () => ({ connectToDb: vi.fn(async () => ({})) }));
const auth = { ok: true };
vi.mock("@/libs/authUser", () => ({ default: vi.fn(async () => (auth.ok ? { payload: { email: "owner@x.com" } } : false)) }));

// Cloudinary must never be touched by these routes.
const cloudinaryDestroy = vi.fn();
vi.mock("cloudinary", () => ({ default: { v2: { config: vi.fn(), api: { delete_resources: cloudinaryDestroy }, utils: {} } } }));

// About model
const aboutStore = { doc: null, lastUpdate: null };
vi.mock("@/models/About/AboutModel", () => ({
  default: {
    findOne: vi.fn(() => {
      const p = Promise.resolve(aboutStore.doc);
      p.select = () => ({ lean: () => Promise.resolve(aboutStore.doc) });
      return p;
    }),
    findByIdAndUpdate: vi.fn(async (_id, update) => {
      aboutStore.lastUpdate = update;
      aboutStore.doc = { ...aboutStore.doc, ...update.$set };
      return aboutStore.doc;
    }),
    create: vi.fn(async (d) => (aboutStore.doc = { _id: "about1", ...d })),
  },
}));

// Contact model
const contacts = [];
vi.mock("@/models/Contact/ContactModel", () => ({
  default: {
    create: vi.fn(async (d) => { const doc = { _id: `c${contacts.length}`, ...d }; contacts.push(doc); return doc; }),
    updateOne: vi.fn(async ({ _id }, { $set }) => { Object.assign(contacts.find((c) => c._id === _id), $set); }),
  },
}));

const req = (url, body, method = "PUT", headers = {}) =>
  new Request(`http://localhost${url}`, { method, body: body ? JSON.stringify(body) : undefined, headers: { "content-type": "application/json", ...headers } });

// ---- About (critical repair 5.1) -----------------------------------------
describe("About save never deletes the photo", () => {
  beforeEach(() => {
    aboutStore.doc = { _id: "about1", text: "old", photos: "https://res.cloudinary.com/demo/image/upload/v1/portrait.jpg" };
    cloudinaryDestroy.mockClear();
  });

  it("editing only the biography leaves the photo untouched and calls no Cloudinary delete", async () => {
    const { PUT } = await import("@/app/api/about/route.js");
    // The old client also resent the photo URL — even then nothing is deleted.
    const res = await PUT(req("/api/about", { text: "New biography", photos: aboutStore.doc.photos }));
    expect(res.status).toBe(200);
    expect(aboutStore.doc.text).toBe("New biography");
    expect(aboutStore.doc.photos).toBe("https://res.cloudinary.com/demo/image/upload/v1/portrait.jpg");
    expect(cloudinaryDestroy).not.toHaveBeenCalled();
  });

  it("text-only payload does not include the photo field at all", async () => {
    const { PUT } = await import("@/app/api/about/route.js");
    await PUT(req("/api/about", { text: "Only text" }));
    expect(Object.keys(aboutStore.lastUpdate.$set)).toEqual(["text"]);
  });

  it("rejects unauthenticated edits", async () => {
    auth.ok = false;
    const { PUT } = await import("@/app/api/about/route.js");
    const res = await PUT(req("/api/about", { text: "x" }));
    expect(res.status).toBe(401);
    auth.ok = true;
  });
});

// ---- Contact form (critical repair 5.6) ----------------------------------
describe("Inquiry endpoint", () => {
  let sent;
  beforeEach(async () => {
    sent = [];
    contacts.length = 0;
    const mailer = await import("@/lib/server/mailer");
    mailer.setTransportForTests({ sendMail: async (m) => { sent.push(m); return { ok: true }; } });
    (await import("@/lib/server/rateLimit")).resetRateLimitsForTests();
    process.env.CONTACT_RECIPIENT = "rushdi.ashique@gmail.com";
    process.env.NODEMAILER_EMAIL = "sender@example.com";
  });

  const valid = {
    name: "Jane <b>Doe</b>",
    email: "jane@example.com",
    message: "<script>alert(1)</script> Hello",
    startedAt: Date.now() - 10000,
    // attempts to choose recipients must be ignored:
    to: "attacker@evil.com",
    cc: "victim@example.com",
    bcc: "x@y.z",
  };

  it("delivers only to the server-configured recipient, no CC/BCC, with escaped HTML", async () => {
    const { POST } = await import("@/app/api/send-mail/route.js");
    const res = await POST(req("/api/send-mail", valid, "POST", { "x-forwarded-for": "1.1.1.1" }));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("rushdi.ashique@gmail.com");
    expect(sent[0].cc).toBeUndefined();
    expect(sent[0].bcc).toBeUndefined();
    expect(sent[0].replyTo).toBe("jane@example.com");
    expect(sent[0].html).not.toContain("<script>");
    expect(sent[0].html).toContain("&lt;script&gt;");
    expect(sent[0].html).not.toContain("<b>Doe</b>");
  });

  it("saves the inquiry before sending and keeps it when email fails", async () => {
    const mailer = await import("@/lib/server/mailer");
    mailer.setTransportForTests({ sendMail: async () => { throw new Error("SMTP down"); } });
    const { POST } = await import("@/app/api/send-mail/route.js");
    const res = await POST(req("/api/send-mail", valid, "POST", { "x-forwarded-for": "2.2.2.2" }));
    expect(res.status).toBe(200);
    expect(contacts).toHaveLength(1);
    expect(contacts[0].emailStatus).toBe("failed");
  });

  it("validates input, ignores honeypot bots and throttles bursts", async () => {
    const { POST } = await import("@/app/api/send-mail/route.js");
    const bad = await POST(req("/api/send-mail", { name: "", email: "x", message: "" }, "POST"));
    expect(bad.status).toBe(400);
    const bot = await POST(req("/api/send-mail", { ...valid, company: "spam inc" }, "POST"));
    expect(bot.status).toBe(200);
    expect(sent).toHaveLength(0);
    let last;
    for (let i = 0; i < 7; i++) last = await POST(req("/api/send-mail", { ...valid, email: `p${i}@x.com` }, "POST", { "x-forwarded-for": "9.9.9.9" }));
    expect(last.status).toBe(429);
  });

  it("uses the default recipient when the env value is missing or invalid", async () => {
    process.env.CONTACT_RECIPIENT = "not-an-email";
    const { inquiryRecipient } = await import("@/lib/server/mailer");
    expect(inquiryRecipient()).toBe("rushdi.ashique@gmail.com");
  });
});
