"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Photo from "@/components/Site/Photo/Photo";
import { cldUrl, isCloudinaryUrl, ratioOf } from "@/lib/images";
import styles from "./PhotoGrid.module.css";

const Lightbox = dynamic(() => import("./PhotoLightbox"), { ssr: false });

const SIZES = {
  masonry: "(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 33vw",
  portrait: "(max-width: 560px) 100vw, 50vw",
  wide: "(max-width: 1200px) 100vw, 1180px",
};

/**
 * Photo grid with an accessible full-screen viewer.
 * layout: "masonry" | "portrait" | "wide"
 */
export default function PhotoGrid({ photos, layout = "masonry", dark = false, title = "", showCaptions = true }) {
  const [index, setIndex] = useState(-1);
  const mode = SIZES[layout] ? layout : "masonry";

  const slides = useMemo(
    () =>
      photos.map((p) => {
        const r = ratioOf(p, 3 / 2);
        const widths = [720, 1280, 1920, 2560];
        return {
          src: cldUrl(p.url, { width: 1920 }),
          alt: p.alt || title,
          description: p.caption || undefined,
          width: 1920,
          height: Math.round(1920 / r),
          srcSet: isCloudinaryUrl(p.url)
            ? widths.map((w) => ({ src: cldUrl(p.url, { width: w }), width: w, height: Math.round(w / r) }))
            : undefined,
        };
      }),
    [photos, title]
  );

  return (
    <>
      <ul className={`${styles[mode]} ${dark ? styles.dark : ""}`}>
        {photos.map((p, i) => (
          <li key={p.id || p.url}>
            <button
              type="button"
              className={styles.item}
              onClick={() => setIndex(i)}
              aria-label={`Open photograph ${i + 1} of ${photos.length}${p.alt ? ` — ${p.alt}` : ""}`}
            >
              <Photo photo={p} alt={p.alt || ""} sizes={SIZES[mode]} width={mode === "wide" ? 1800 : 1100} priority={i < 2} />
            </button>
            {showCaptions && p.caption && mode !== "masonry" && <p className={styles.caption}>{p.caption}</p>}
          </li>
        ))}
      </ul>
      {index >= 0 && <Lightbox slides={slides} index={index} onClose={() => setIndex(-1)} />}
    </>
  );
}
