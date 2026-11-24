import fs from "node:fs";
import path from "node:path";

// Neutral 1×1 JPEG (and a larger generated one) so tests never contact Cloudinary.
const PIXEL = Buffer.from(
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
  "base64"
);

export async function isolateNetwork(context) {
  await context.route(/res\.cloudinary\.com|picsum\.photos/, (route) => route.fulfill({ contentType: "image/jpeg", body: PIXEL }));
  await context.route(/app\.ponxia\.com/, (route) =>
    route.fulfill({ contentType: "text/html", body: "<html><body>Ponxia booking (test stub)</body></html>" })
  );
}

export async function signInPreview(page) {
  const res = await page.request.post("/api/auth/preview-login");
  if (!res.ok()) throw new Error("Preview sign-in unavailable");
}

/** Write a small real JPEG to disk for upload tests (sharp is a project dependency). */
export async function makeJpeg(name, { width = 900, height = 600, color = "#b4532f" } = {}) {
  const sharp = (await import("sharp")).default;
  const dir = path.join(process.cwd(), "test-results", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, name);
  await sharp({ create: { width, height, channels: 3, background: color } }).jpeg({ quality: 80 }).toFile(file);
  return file;
}
