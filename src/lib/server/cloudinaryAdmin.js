import cloudinary from "cloudinary";
import { cloudNameFromUrl, isCloudinaryUrl, parsePublicId } from "@/lib/images";

// The ONLY place a Cloudinary asset can be destroyed. It is called solely by
// the Photo library's explicit "Delete permanently" action after a usage check.
// Editing, replacing or removing content never deletes files (REL-01, D-03).

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET || process.env.NEXT_PUBLIC_API_SECRET;

export async function deleteAssetPermanently(url) {
  // Preview mode and local development never delete real files.
  if (process.env.DATA_MODE === "fixtures") return { skipped: true, reason: "preview-mode" };
  if (process.env.NODE_ENV === "development" && process.env.ALLOW_DEV_DELETES !== "true") {
    return { skipped: true, reason: "development" };
  }
  if (!isCloudinaryUrl(url)) return { skipped: true, reason: "not-a-cloudinary-url" };
  if (!CLOUD_NAME || cloudNameFromUrl(url) !== CLOUD_NAME) {
    return { skipped: true, reason: "different-cloud" };
  }
  const publicId = parsePublicId(url);
  if (!publicId) return { skipped: true, reason: "no-public-id" };
  cloudinary.v2.config({ cloud_name: CLOUD_NAME, api_key: API_KEY, api_secret: API_SECRET });
  const result = await cloudinary.v2.api.delete_resources([publicId], {
    type: "upload",
    resource_type: "image",
    invalidate: true,
  });
  return { deleted: result?.deleted?.[publicId] === "deleted", publicId };
}

/** Signed-upload parameters (used when CLOUDINARY_SIGNED_UPLOADS=1). */
export function signUploadParams(params = {}) {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER || "rushdi-captures";
  const toSign = { timestamp, folder, ...params };
  const signature = cloudinary.v2.utils.api_sign_request(toSign, API_SECRET);
  return { ...toSign, signature, apiKey: API_KEY, cloudName: CLOUD_NAME };
}
