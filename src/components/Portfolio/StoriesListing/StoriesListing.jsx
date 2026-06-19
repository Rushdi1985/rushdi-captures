import { garamond } from "@/constants/fonts";
import Link from "next/link";
import "./StoriesListing.css";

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
  other: "",
};

// The stories list API returns createdAt, so dates render; this still
// guards against missing/invalid values for older payloads.
const fmtDate = (d) => {
  if (!d) return null;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toLocaleDateString("en-CA", { month: "long", year: "numeric" });
};

const StoriesListing = ({ items = [] }) => {
  const featured = items?.[0];

  return (
    <div className="sl">
      {/* SECTION A — PAGE HEADER */}
      <header className="sl__header">
        <div className="sl__headerLeft">
          <span className="sl__label">Stories</span>
          <h1 className={`sl__title ${garamond.className}`}>
            Visual
            <em className="sl__titleItalic">Narratives</em>
          </h1>
          <span className="sl__divider" />
        </div>
        <p className="sl__intro">
          Every image carries a story. These are the ones worth telling —
          moments of joy, connection, and quiet beauty.
        </p>
      </header>

      {/* SECTION B — FEATURED STORY (items[0]) */}
      {featured && (
        <Link href={`/stories/${featured?.slug}`} className="featuredCard">
          {featured?.featured1 && (
            <img src={featured.featured1} alt="" className="featuredImg" />
          )}
          <div className="featuredGrad" />
          <div className="featuredBody">
            <div className="featuredLeft">
              <span className="featuredBadge">Featured</span>
              <h2 className={`featuredTitle ${garamond.className}`}>
                {featured?.title}
              </h2>
            </div>
            <div className="featuredRight">
              {fmtDate(featured?.createdAt) && (
                <span className="featuredDate">
                  {fmtDate(featured?.createdAt)}
                </span>
              )}
              <span className="featuredRead">Read Story →</span>
            </div>
          </div>
        </Link>
      )}

      {/* SECTION C — MASONRY GRID (items[1] onwards) */}
      <div className="storyMasonry">
        {items.slice(1).map((item, i) => (
          <Link
            key={item._id || i}
            href={`/stories/${item.slug}`}
            className="storyCard"
          >
            <div className="storyCardImg">
              {item.featured1 ? (
                <img src={item.featured1} alt={item.title} loading="lazy" />
              ) : (
                <div className="storyCardPlaceholder" />
              )}
            </div>
            <div className="storyCardBody">
              {CAT_LABELS[item.category] && (
                <span className="storyCardCat">
                  {CAT_LABELS[item.category]}
                </span>
              )}
              <h3 className={`storyCardTitle ${garamond.className}`}>
                {item.title}
              </h3>
              {item.description1 && (
                <p className="storyCardExcerpt">
                  {item.description1.slice(0, 130)}
                  {item.description1.length > 130 ? "..." : ""}
                </p>
              )}
              <span className="storyCardRead">Read Story →</span>
              {fmtDate(item.createdAt) && (
                <span className="storyCardDate">{fmtDate(item.createdAt)}</span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Show message if only one story exists */}
      {items.length <= 1 && (
        <div className="storiesEmpty">More stories coming soon.</div>
      )}
    </div>
  );
};

export default StoriesListing;
