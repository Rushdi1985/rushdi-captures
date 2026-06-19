"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "./StrangersGallery.css";

const StrangersGallery = ({ images = [] }) => {
  const router = useRouter();
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  return (
    <div className="sPage">
      {/* Back button — sits above the hero */}
      <button onClick={() => router.back()} className="sBack">
        ← Portfolio
      </button>

      {/* SECTION A — HERO */}
      <section className="sHero">
        <div className="sHeroContent">
          <span className="sEyebrow">A Portrait Series</span>
          <h1 className="sTitle g">Strangers</h1>
          <p className="sSubtitle">
            Every face is a story never fully told. These are the people I met
            for a moment — and photographed for a lifetime.
          </p>
          <div className="sDivider" />
          <p className="sCount">{images.length} portraits</p>
        </div>
      </section>

      {/* SECTION B — PHOTO GRID */}
      {images.length === 0 ? (
        <div className="sEmpty">
          <p>
            No portraits yet. Add galleries with the &quot;strangers&quot;
            category in the admin.
          </p>
          <Link href="/galleries">← Back to Portfolio</Link>
        </div>
      ) : (
        <div className="sGallery">
          {images.map((img, i) => (
            <div
              key={img._id || i}
              className="sItem"
              onClick={() => setLightboxIndex(i)}
            >
              <img
                src={img.image}
                alt={img.title || "Portrait"}
                loading={i < 4 ? "eager" : "lazy"}
              />
              <div className="sItemOverlay">
                <span className="sItemExpand">⤢</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={images.map((img) => ({ src: img.image, alt: img.title }))}
        styles={{
          container: { backgroundColor: "rgba(10,8,6,0.98)" },
        }}
      />
    </div>
  );
};

export default StrangersGallery;
