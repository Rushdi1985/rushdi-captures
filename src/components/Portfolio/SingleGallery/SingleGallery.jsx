"use client";

import { garamond } from "@/constants/fonts";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "./SingleGallery.css";

// Human-readable labels for gallery categories, used in the breadcrumb.
const CATEGORY_LABELS = {
  portraits: "Portraits & Families",
  events: "Events & Concert",
  landscape: "Nature & Landscape",
  documentary: "Documentary",
  wedding: "Wedding",
  strangers: "Strangers",
};

// Lowercase, sentence-friendly category labels for the conversion CTA, e.g.
// "Planning a wedding session?" — kept separate from the breadcrumb labels.
const CTA_CATEGORY_LABELS = {
  portraits: "portrait",
  events: "event",
  landscape: "nature & landscape",
  documentary: "documentary",
  wedding: "wedding",
  strangers: "street portrait",
};

// Renders a title with its last word italicised for an editorial accent.
const renderTitle = (title) => {
  if (!title) return null;
  const words = title.trim().split(/\s+/);
  if (words.length === 1) return <em>{words[0]}</em>;
  const lastWord = words.pop();
  return (
    <>
      {words.join(" ")} <em>{lastWord}</em>
    </>
  );
};

const SingleGallery = ({
  title,
  parentTitle = "Portfolio",
  category = null,
  description,
  photos = [],
  prevGallery,
  nextGallery,
  albumParam,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const items = (photos || [])
    .filter((p) => p?.image)
    .map((p) => ({ src: p.image, alt: p?.title || "" }));

  const headerImage = items?.[0]?.src;

  return (
    <div className="sgal">
      {/* 1. DARK ATMOSPHERIC HEADER */}
      <header className="sgal__header">
        {headerImage && (
          <Image
            src={headerImage}
            alt={title || "Gallery"}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
        )}
        <div className="sgal__headerOverlay" />
        <div className="sgal__headerContent">
          <div className="sgal__headerLeft">
            <nav className="sgal__breadcrumb">
              <Link href="/galleries">Portfolio</Link>
              <span className="sgal__breadSep">/</span>
              {category && (
                <>
                  <Link href={`/galleries?category=${category}`}>
                    {CATEGORY_LABELS[category] || category}
                  </Link>
                  <span className="sgal__breadSep">/</span>
                </>
              )}
              {parentTitle && albumParam && (
                <>
                  <Link href={`/galleries/${albumParam}`}>{parentTitle}</Link>
                  <span className="sgal__breadSep">/</span>
                </>
              )}
              <span className="sgal__breadCurrent">{title}</span>
            </nav>
            <h1 className={`sgal__title ${garamond.className}`}>
              {renderTitle(title)}
            </h1>
            <div className="sgal__divider" />
          </div>
          <div className="sgal__headerRight">
            {items.length > 0 && (
              <>
                <span className={`sgal__statNum ${garamond.className}`}>
                  {items.length}
                </span>
                <span className="sgal__statText">Photographs</span>
              </>
            )}
            {parentTitle && (
              <span className="sgal__statText">{parentTitle}</span>
            )}
          </div>
        </div>
      </header>

      {/* 2. STATS BAR */}
      <div className="sgal__statsBar">
        <div className="stat">
          <span className={`statNum ${garamond.className}`}>
            {items.length}
          </span>
          <span className="statLabel">Photos</span>
        </div>

        <span className="sgal__statSep" />

        <div className="stat">
          <span className={`statNum ${garamond.className}`}>⤢</span>
          <span className="statLabel">Fullscreen</span>
        </div>

        {description && (
          <>
            <span className="sgal__statSep" />
            <div className="sgal__barDescWrap">
              <p className="barDesc">{description}</p>
            </div>
          </>
        )}
      </div>

      {/* 3. MASONRY PHOTO GRID */}
      {items.length === 0 ? (
        <p className="sgal__empty">This gallery has no photos yet.</p>
      ) : (
        <div className="masonryGrid">
          {items.map((photo, i) => (
            <div
              key={i}
              className="masonryItem"
              onClick={() => setLightboxIndex(i)}
            >
              {/* Plain <img>: CSS columns masonry needs natural heights;
                  Cloudinary already serves optimized formats (f_auto). */}
              <img src={photo.src} alt={photo.alt} loading="lazy" />
              <div className="masonryHover">
                <span className="expandIcon">⤢</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. CONVERSION CTA — visitor is at peak interest after viewing work */}
      <div className="sgal__cta">
        <div className="sgal__ctaInner">
          <p className="sgal__ctaText">
            {category
              ? `Planning a ${
                  CTA_CATEGORY_LABELS[category] || category.toLowerCase()
                } session?`
              : "Interested in working together?"}
          </p>
          <Link href="/contact" className="sgal__ctaLink">
            Schedule a free consultation →
          </Link>
        </div>
      </div>

      {/* 5. GALLERY NAVIGATION */}
      <nav className="sgal__nav">
        {prevGallery ? (
          <Link
            href={`/galleries/${albumParam}/${prevGallery._id}`}
            className="sgal__navBtn"
          >
            ← {prevGallery.title?.slice(0, 30)}
          </Link>
        ) : (
          <div />
        )}

        {albumParam ? (
          <Link href={`/galleries/${albumParam}`} className="sgal__navCenter">
            ← Back to Gallery
          </Link>
        ) : (
          <span className="sgal__navCenter">{parentTitle}</span>
        )}

        {nextGallery ? (
          <Link
            href={`/galleries/${albumParam}/${nextGallery._id}`}
            className="sgal__navBtn"
            style={{ textAlign: "right" }}
          >
            {nextGallery.title?.slice(0, 30)} →
          </Link>
        ) : (
          <div />
        )}
      </nav>

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={items.map((p) => ({ src: p.src }))}
        styles={{
          container: { backgroundColor: "rgba(28, 22, 15, 0.97)" },
          button: { color: "var(--rc-accent)" },
        }}
      />
    </div>
  );
};

export default SingleGallery;
