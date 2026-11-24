import { requireAdmin } from "@/lib/server/auth";
import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const dynamic = "force-dynamic";

/**
 * Local-only upload target for isolated development (NEXT_PUBLIC_UPLOAD_MODE=local).
 * Disabled in production builds and unless explicitly enabled, so it can never
 * replace Cloudinary on the live site.
 */
export async function POST(request) {
  if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_UPLOAD_MODE !== "local") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const { error } = await requireAdmin(request);
  if (error) return error;
  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "No file" }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = (file.name?.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "dev-uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buffer);
  let width = null;
  let height = null;
  try {
    const sharp = (await import("sharp")).default;
    const meta = await sharp(buffer).metadata();
    width = meta.width || null;
    height = meta.height || null;
  } catch {
    /* dimensions optional */
  }
  const origin = new URL(request.url).origin;
  return NextResponse.json({ secure_url: `${origin}/dev-uploads/${name}`, public_id: name, width, height, bytes: buffer.length });
}
