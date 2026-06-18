"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "./SinglePortfolioHero.css";

// Splits a title at " — " into a normal first part and an italic second
// part. Falls back to rendering the whole title when no delimiter exists.
const splitTitle = (title) => {
  if (!title) return { main: "", em: "" };
  const parts = title.split(" — ");
  if (parts.length > 1) {
    return { main: parts[0], em: parts.slice(1).join(" — ") };
  }
  return { main: title, em: "" };
};

const firstSentence = (text) => {
  if (!text) return "";
  const match = text.match(/[^.!?]+[.!?]/);
  return (match ? match[0] : text).trim();
};

const fmtDate = (d) => {
  if (!d) return null;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toLocaleDateString("en-CA", { month: "long", year: "numeric" });
};

const SinglePortfolioHero = ({ data, nextStory }) => {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  if (!data) return null;

  const { main: titleMain, em: titleEm } = splitTitle(data?.title);
  const date = fmtDate(data?.createdAt);

  // Pull quote: first sentence of description3 if present, else description2.
  const quoteSource = data?.description3 || data?.description2;
  const pullQuote = firstSentence(quoteSource);

  // Masonry photos: featured3 + every otherPhoto.
  const allPhotos = [
    data?.featured3,
    ...(Array.isArray(data?.otherPhotos) ? data.otherPhotos : []),
  ].filter(Boolean);

  const nextTitle = splitTitle(nextStory?.title);

  return (
    <article className="sp">
      {/* 1. HERO */}
      <section className="sp__hero">
        {data?.featured1 && (
          <Image
            src={data.featured1}
            alt={data?.title || "Story hero"}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center" }}
          />
        )}
        <div className="sp__heroOverlay" />
        <motion.div
          className="sp__heroContent"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <div className="sp__heroLeft">
            <div className="sp__meta">
              {data?.category && (
                <span className="sp__catBadge">{data.category}</span>
              )}
              {date && <span className="sp__metaText">{date}</span>}
              {data?.location && (
                <span className="sp__metaText">· {data.location}</span>
              )}
            </div>
            <h1 className={`sp__heroTitle ${garamond.className}`}>
              {titleMain}
              {titleEm && <em>{titleEm}</em>}
            </h1>
          </div>
          <div className="sp__scroll">
            <span className="sp__scrollLine" />
            <span className="sp__scrollText">Scroll</span>
          </div>
        </motion.div>
      </section>

      {/* 2. OPENING TEXT */}
      {data?.description1 && (
        <section className="sp__opening">
          <div className="sp__openingInner">
            <p className="sp__openingText">{data.description1}</p>
          </div>
        </section>
      )}

      {/* 3. FIRST FEATURED IMAGE */}
      {data?.featured2 && (
        <div className="sp__fullImg">
          <Image
            src={data.featured2}
            alt={data?.title || ""}
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
            className="sp__fullImgImg"
          />
          {data?.location && (
            <span className="sp__fullImgCaption">{data.location}</span>
          )}
        </div>
      )}

      {/* 4. TWO-COLUMN TEXT */}
      {data?.description2 && (
        <section className="sp__twoCol">
          <p className="sp__bodyText">{data.description2}</p>
          {pullQuote && (
            <blockquote className={`sp__pullQuote ${garamond.className}`}>
              “{pullQuote}”
            </blockquote>
          )}
        </section>
      )}

      {/* 5. PHOTO MASONRY */}
      {allPhotos.length > 0 && (
        <div className="sp__photoGrid">
          {allPhotos.map((src, i) => (
            <div
              key={i}
              className="sp__photoItem"
              onClick={() => setLightboxIndex(i)}
            >
              {/* Plain <img>: CSS columns masonry needs natural heights;
                  Cloudinary already serves optimized formats (f_auto). */}
              <img src={src} alt="" loading="lazy" />
            </div>
          ))}
        </div>
      )}

      {/* 6. CLOSING TEXT + END STRIP */}
      <div className="sp__closingWrap">
        {data?.description3 && (
          <div className="sp__closingText">
            <p>{data.description3}</p>
          </div>
        )}

        <div className="sp__endStrip">
          <Link href="/stories" className="sp__back">
            <span aria-hidden="true">←</span> Back to Stories
          </Link>
          <div className="sp__share">
            <span className="sp__shareLabel">Share</span>
            <span className="sp__shareCircle">ig</span>
            <span className="sp__shareCircle">fb</span>
            <span className="sp__shareCircle">lk</span>
          </div>
        </div>
      </div>

      {/* 7. NEXT STORY TEASER */}
      {nextStory && (
        <Link href={`/stories/${nextStory.slug}`} className="sp__nextStory">
          <div className="sp__nextImg">
            {(nextStory.image || nextStory.featured1) && (
              <Image
                src={nextStory.image || nextStory.featured1}
                alt={nextStory.title || ""}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: "cover" }}
              />
            )}
            <div className="sp__nextImgOverlay" />
            <span className="sp__nextImgLabel">Up Next</span>
          </div>
          <div className="sp__nextContent">
            <span className="sp__nextLabel">Up Next</span>
            <h3 className={`sp__nextTitle ${garamond.className}`}>
              {nextTitle.main}
              {nextTitle.em && <em>{nextTitle.em}</em>}
            </h3>
            <span className="sp__nextArrow">Read Story →</span>
          </div>
        </Link>
      )}

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={allPhotos.map((src) => ({ src }))}
        styles={{
          container: { backgroundColor: "rgba(28, 22, 15, 0.97)" },
          button: { color: "var(--rc-accent)" },
        }}
      />
    </article>
  );
};

export default SinglePortfolioHero;
