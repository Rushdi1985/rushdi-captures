export default function cloudinaryLoader({ src, width, quality }) {
  // Non-Cloudinary sources (e.g. local /assets/*) pass through untouched.
  if (!src.includes('/upload/')) {
    return src;
  }
  const base = src.split('/upload/')[0];
  const path = src.split('/upload/')[1];
  return `${base}/upload/f_auto,q_auto,w_${width}/${path}`;
}
