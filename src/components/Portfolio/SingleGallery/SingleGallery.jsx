"use client";

import { garamond } from "@/constants/fonts";
import Link from "next/link";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "./SingleGallery.css";

const SingleGallery = ({ title, description, images = [] }) => {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const photos = (images || [])
    .filter((item) => item?.image)
    .map((item) => ({
      src: item.image,
      alt: item?.title || "",
    }));

  return (
    <div className="sgal">
      <header className="pageHeader">
        <p className="breadcrumb">
          <Link href="/">Home</Link>
          {" / "}
          <Link href="/galleries">Portfolio</Link>
          {" / "}
          <span>{title}</span>
        </p>
        <h1 className={`pageTitle ${garamond.className}`}>{title}</h1>
        {description ? <p className="pageDesc">{description}</p> : null}
        <div className="goldDivider" />
      </header>

      <section>
        {photos.length === 0 ? (
          <p className="sgal__empty">No photos in this gallery yet.</p>
        ) : (
          <div className="masonryGrid">
            {photos.map((photo, index) => (
              <div
                key={index}
                className="masonryItem"
                onClick={() => setLightboxIndex(index)}
              >
                {/* Plain <img>: CSS columns masonry needs natural heights,
                    and Cloudinary already serves optimized formats (f_auto). */}
                <img src={photo.src} alt={photo.alt || ""} loading="lazy" />
              </div>
            ))}
          </div>
        )}

        <div className="sgal__back-wrap">
          <Link href="/galleries" className="sgal__back">
            <span aria-hidden="true">←</span> Back to Portfolio
          </Link>
        </div>
      </section>

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={photos.map((p) => ({ src: p.src }))}
        styles={{
          container: { backgroundColor: "rgba(28, 22, 15, 0.97)" },
          button: { color: "var(--rc-accent)" },
        }}
      />
    </div>
  );
};

export default SingleGallery;
