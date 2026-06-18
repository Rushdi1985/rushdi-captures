"use client";

import { garamond } from "@/constants/fonts";
import Link from "next/link";
import { useState } from "react";
import { MasonryPhotoAlbum } from "react-photo-album";
import "react-photo-album/masonry.css";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "./SingleGallery.css";

const SingleGallery = ({ title, description, images = [] }) => {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const photos = (images || [])
    .filter((item) => item?.image)
    .map((item) => ({
      src: item.image,
      width: 4,
      height: 3,
      alt: item?.title || "",
    }));

  return (
    <div className="sgal">
      <header className="sgal__header">
        <p className="sgal__breadcrumb">Home / Portfolio / {title}</p>
        <h1 className={`sgal__title ${garamond.className}`}>{title}</h1>
        {description ? <p className="sgal__desc">{description}</p> : null}
        <span className="sgal__divider" />
      </header>

      <section className="sgal__grid">
        {photos.length === 0 ? (
          <p className="sgal__empty">No photos in this gallery yet.</p>
        ) : (
          <MasonryPhotoAlbum
            photos={photos}
            spacing={3}
            columns={(containerWidth) => {
              if (containerWidth < 600) return 1;
              if (containerWidth < 1000) return 2;
              return 3;
            }}
            onClick={({ index }) => setLightboxIndex(index)}
          />
        )}

        <Link href="/galleries" className="sgal__back">
          <span aria-hidden="true">←</span> Back to Portfolio
        </Link>
      </section>

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={photos.map((p) => ({ src: p.src }))}
        styles={{ container: { backgroundColor: "rgba(28, 22, 15, 0.97)" } }}
      />
    </div>
  );
};

export default SingleGallery;
