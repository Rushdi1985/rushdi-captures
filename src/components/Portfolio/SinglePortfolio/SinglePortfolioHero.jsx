"use client";

import { garamond } from "@/constants/fonts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "./SinglePortfolioHero.css";

// Human-readable category labels. Includes backward-compat entries for the
// old story enum values ('portrait'/'event'/'nature') so legacy data still
// renders correctly.
const CAT_LABELS = {
  wedding: "Wedding",
  portraits: "Portraits",
  events: "Events",
  landscape: "Landscape",
  documentary: "Documentary",
  strangers: "Strangers",
  portrait: "Portraits", // backward compat for old data
  event: "Events", // backward compat
  nature: "Landscape", // backward compat
  other: "Story",
};

const SinglePortfolioHero = ({ data, nextStory, moreStories }) => {
  const router = useRouter();
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  if (!data) return null;

  // Full image set for the gallery + lightbox. featured2 is shown as the
  // full-bleed image above, so the gallery starts at featured3.
  const allPhotos = [
    data?.featured3,
    ...(Array.isArray(data?.otherPhotos) ? data.otherPhotos : []),
  ].filter(Boolean);

  return (
    <article className="story">
      {/* ── SECTION 2: HERO ── */}
      <section className="storyHero">
        {data?.featured1 && (
          <img src={data.featured1} alt="" className="storyHeroImg" />
        )}
        <div className="storyHeroGrad" />

        <button onClick={() => router.back()} className="storyBack">
          ← Back to Stories
        </button>

        <div className="storyHeroContent">
          <div className="storyHeroMeta">
            {data?.category && (
              <span className="storyHeroCat">
                {CAT_LABELS[data.category] || data.category}
              </span>
            )}
            {data?.createdAt && (
              <span className="storyHeroDate">
                {new Date(data.createdAt).toLocaleDateString("en-CA", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
            {data?.location && (
              <span className="storyHeroLoc">· {data.location}</span>
            )}
          </div>

          <h1 className={`storyHeroTitle ${garamond.className}`}>
            {data?.title?.includes("—") ? (
              <>
                {data.title.split("—")[0].trim()}
                <em>— {data.title.split("—").slice(1).join("—").trim()}</em>
              </>
            ) : (
              data?.title
            )}
          </h1>
        </div>

        <div className="storyScrollIndicator">
          <div className="storyScrollLine" />
          <span className="storyScrollText">Scroll</span>
        </div>
      </section>

      {/* ── SECTION 3: OPENING TEXT ── */}
      {data?.description1 && (
        <section className="storyOpening">
          <p className={`storyOpeningText ${garamond.className}`}>
            {data.description1}
          </p>
        </section>
      )}

      {/* ── SECTION 4: FULL-BLEED IMAGE ── */}
      {data?.featured2 && (
        <section className="storyFullImg">
          <img src={data.featured2} alt="" loading="lazy" />
          {data?.location && (
            <span className="storyFullImgCap">{data.location}</span>
          )}
        </section>
      )}

      {/* ── SECTION 5: BODY TEXT + PULL QUOTE ── */}
      {data?.description2 && (
        <section className="storyBody">
          <div className="storyBodyGrid">
            <p className="storyBodyText">{data.description2}</p>
            <div className="storyBodySpacer" />
            <blockquote className={`storyPullQuote ${garamond.className}`}>
              {(() => {
                const sentences = data.description2
                  .split(/[.!?]/)
                  .filter((s) => s.trim().length > 20);
                return sentences[sentences.length - 1]?.trim() || "";
              })()}
            </blockquote>
          </div>
        </section>
      )}

      {/* ── SECTION 6: DECORATIVE DIVIDER ── */}
      {allPhotos.length > 0 && (
        <div className="storyDivider">
          <div className="storyDividerLine" />
          <span className={`storyDividerIcon ${garamond.className}`}>✦</span>
          <div className="storyDividerLine" />
        </div>
      )}

      {/* ── SECTION 7: IMAGE GALLERY ── */}
      {allPhotos.length > 0 && (
        <section className="storyGallerySection">
          <div className="storyGalleryHeader">
            <span className="storyGalleryLabel">From this story</span>
            <span className="storyGalleryCount">
              {allPhotos.length} photograph{allPhotos.length !== 1 ? "s" : ""}
              {" · click to enlarge"}
            </span>
          </div>

          <div className="storyGallery">
            {allPhotos.map((src, i) => (
              <div
                key={i}
                className="storyGalleryItem"
                onClick={() => setLightboxIndex(i)}
              >
                <img src={src} alt="" loading="lazy" />
                <div className="storyGalleryOverlay">
                  <span className="storyGalleryExpand">⤢</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── SECTION 8: CLOSING TEXT ── */}
      {data?.description3 && (
        <section className="storyClosing">
          <p className="storyClosingText">{data.description3}</p>
        </section>
      )}

      {/* Story conversion — placed after content, before end strip */}
      <div className="storyConvert">
        <div className="storyConvertInner">
          <p className={`storyConvertTitle ${garamond.className}`}>
            Interested in having your story told?
          </p>
          <p className="storyConvertSub">
            Every milestone deserves to be preserved. Let&apos;s create
            something together.
          </p>
          <Link href="/contact" className="storyConvertLink">
            Schedule a free consultation →
          </Link>
        </div>
      </div>

      {/* ── SECTION 9: END STRIP ── */}
      <div className="storyEndStrip">
        <button onClick={() => router.back()} className="storyEndBack">
          ← Back to Stories
        </button>
        <div className="storyShareRow">
          <span className="storyShareLabel">Share</span>
          {[
            { label: "ig", url: `https://instagram.com` },
            { label: "fb", url: `https://facebook.com` },
          ].map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="storyShareCircle"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      {/* ── NEXT STORY — full-width cinematic ── */}
      {nextStory && (
        <Link href={`/stories/${nextStory.slug}`} className="storyNextHero">
          {nextStory.featured1 && (
            <img
              src={nextStory.featured1}
              alt={nextStory.title}
              className="storyNextHeroImg"
            />
          )}
          <div className="storyNextHeroOverlay" />

          <div className="storyNextHeroContent">
            <div className="storyNextHeroTop">
              <span className="storyNextEyebrow">Up Next</span>
            </div>
            <div className="storyNextHeroBottom">
              <div className="storyNextHeroText">
                <h3 className={`storyNextHeroTitle ${garamond.className}`}>
                  {nextStory.title?.includes("—") ? (
                    <>
                      {nextStory.title.split("—")[0].trim()}
                      <em>
                        {" — "}
                        {nextStory.title.split("—").slice(1).join("—").trim()}
                      </em>
                    </>
                  ) : (
                    nextStory.title
                  )}
                </h3>
                {nextStory.description1 && (
                  <p className="storyNextHeroExcerpt">
                    {nextStory.description1.slice(0, 100)}...
                  </p>
                )}
              </div>
              <span className="storyNextHeroRead">Read Story →</span>
            </div>
          </div>
        </Link>
      )}

      {/* ── MORE STORIES — 2 card row ── */}
      {moreStories && moreStories.length > 0 && (
        <div className="storyMoreSection">
          <div className="storyMoreHeader">
            <span className="storyMoreLabel">More Stories</span>
            <Link href="/stories" className="storyMoreAll">
              View All →
            </Link>
          </div>
          <div className="storyMoreGrid">
            {moreStories.map((s, i) => (
              <Link
                key={s._id || i}
                href={`/stories/${s.slug}`}
                className="storyMoreCard"
              >
                <div className="storyMoreCardImg">
                  {s.featured1 && (
                    <img src={s.featured1} alt={s.title} loading="lazy" />
                  )}
                </div>
                <div className="storyMoreCardBody">
                  {CAT_LABELS[s.category] && (
                    <span className="storyMoreCardCat">
                      {CAT_LABELS[s.category]}
                    </span>
                  )}
                  <h4 className={`storyMoreCardTitle ${garamond.className}`}>
                    {s.title}
                  </h4>
                  <span className="storyMoreCardRead">Read →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={allPhotos.map((src) => ({ src }))}
        styles={{ container: { backgroundColor: "rgba(28,22,15,0.97)" } }}
      />
    </article>
  );
};

export default SinglePortfolioHero;
