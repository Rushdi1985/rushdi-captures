import { cldUrl, cldSrcSet, ratioOf } from "@/lib/images";

/**
 * Responsive photo. Cloudinary images are requested at the size the layout
 * needs (f_auto/q_auto → WebP/AVIF). Width/height are always set so the page
 * does not jump while images load.
 */
export default function Photo({
  photo,
  src,
  alt = "",
  sizes = "100vw",
  priority = false,
  className,
  style,
  ratio,
  fit = "cover",
  position,
  width: fixedWidth = 1600,
}) {
  const url = src || photo?.url;
  if (!url) return null;
  const r = ratio || ratioOf(photo, 3 / 2);
  const width = Math.round(fixedWidth);
  const height = Math.round(width / r);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cldUrl(url, { width })}
      srcSet={cldSrcSet(url)}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt || photo?.alt || ""}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : undefined}
      className={className}
      style={{ objectFit: fit, objectPosition: position, ...style }}
    />
  );
}
