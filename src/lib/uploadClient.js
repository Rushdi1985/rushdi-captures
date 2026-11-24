"use client";
// Browser-side upload helpers: resize oversized photos, upload to Cloudinary
// (or the local dev target), and report progress.

import { MAX_DIMENSION, MAX_UPLOAD_MB, needsResize } from "@/lib/uploadQueue";

export async function prepareFile(file) {
  if (!file?.type?.startsWith("image/")) {
    throw new Error("Only image files can be uploaded.");
  }
  if (!needsResize(file)) return { file };
  // Too large for the upload service: make a high-quality copy that fits
  // (long edge up to 4096 px) rather than rejecting the photo.
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let quality = 0.92;
  let blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", quality));
  while (blob && blob.size > MAX_UPLOAD_MB * 1024 * 1024 && quality > 0.6) {
    quality -= 0.08;
    blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", quality));
  }
  if (!blob || blob.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`This photo is too large (over ${MAX_UPLOAD_MB} MB) even after resizing.`);
  }
  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return {
    file: new File([blob], name, { type: "image/jpeg", lastModified: file.lastModified }),
    note: `Resized to fit the ${MAX_UPLOAD_MB} MB upload limit`,
  };
}

function xhrUpload(url, form, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      let body = {};
      try {
        body = JSON.parse(xhr.responseText || "{}");
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body?.error?.message || body?.error || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error — Failed to fetch"));
    xhr.send(form);
  });
}

/** Upload one file; resolves to { url, publicId, width, height, bytes }. */
export async function uploadFile(file, onProgress) {
  // Sample-data/review builds never upload to the real Cloudinary account.
  if (process.env.NEXT_PUBLIC_REVIEW_DEMO === "1") {
    if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_UPLOAD_MODE !== "local") {
      throw new Error("Uploads are switched off in the review preview — nothing is sent to your photo storage.");
    }
  }
  const form = new FormData();
  form.append("file", file);
  let endpoint;
  if (process.env.NEXT_PUBLIC_UPLOAD_MODE === "local") {
    endpoint = "/api/dev-upload";
  } else if (process.env.NEXT_PUBLIC_CLOUDINARY_SIGNED === "1") {
    const res = await fetch("/api/cloudinary/sign", { method: "POST" });
    const { data } = await res.json();
    if (!res.ok || !data) throw new Error("Upload signing failed — sign in again.");
    form.append("api_key", data.apiKey);
    form.append("timestamp", data.timestamp);
    form.append("signature", data.signature);
    form.append("folder", data.folder);
    endpoint = `https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`;
  } else {
    form.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_PRESET);
    endpoint = `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUD_NAME}/image/upload`;
  }
  const r = await xhrUpload(endpoint, form, onProgress);
  if (!r?.secure_url) throw new Error("Upload service did not return a photo URL.");
  return { url: r.secure_url, publicId: r.public_id || "", width: r.width || null, height: r.height || null, bytes: r.bytes || null };
}
