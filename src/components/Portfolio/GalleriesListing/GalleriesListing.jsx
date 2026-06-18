import { garamond } from "@/constants/fonts";
import Image from "next/image";
import Link from "next/link";
import "./GalleriesListing.css";

// Category filter tabs shown above the content on /galleries.
const CATEGORIES = [
  { value: null, label: "All Work" },
  { value: "portraits", label: "Portraits & Families" },
  { value: "events", label: "Events & Concert" },
  { value: "landscape", label: "Nature & Landscape" },
  { value: "documentary", label: "Documentary" },
  { value: "wedding", label: "Wedding" },
  { value: "strangers", label: "Strangers" },
];

// The 4-tile asymmetric overview shown when no category filter is active.
// Each tile links to a real category filter and borrows the cover image of
// a gallery in that category when one exists.
const OVERVIEW = [
  {
    num: "01",
    name: "Portraits &",
    em: "Families",
    category: "portraits",
    fallback: "#2C2318",
    className: "catCard1",
  },
  {
    num: "02",
    name: "Events &",
    em: "Concert",
    category: "events",
    fallback: "#24201A",
    className: "catCard2",
  },
  {
    num: "03",
    name: "Nature &",
    em: "Landscape",
    category: "landscape",
    fallback: "#2C2318",
    className: "catCard3",
  },
  {
    num: "04",
    name: "Documentary",
    em: "& Stories",
    category: "documentary",
    fallback: "#1C1510",
    className: "catCard4",
  },
];

// Decide where a gallery card should point based on how many albums it has:
//   1 album  → straight to the photos
//   many     → the album list page
//   none     → no link (coming soon)
const galleryHref = (item) => {
  const albumIds = Array.isArray(item?.albumId) ? item.albumId : [];
  if (albumIds.length === 1) return `/galleries/${item._id}/${albumIds[0]}`;
  if (albumIds.length > 1) return `/galleries/${item._id}`;
  return null;
};

const GalleriesListing = ({ items = [], activeCategory = null }) => {
  return (
    <div className="gl">
      {/* SECTION A — PAGE HEADER */}
      <header className="gl__header">
        <div className="gl__headerLeft">
          <span className="gl__label">Work</span>
          <h1 className={`gl__title ${garamond.className}`}>
            Portfolio
            <em className="gl__titleItalic">Collections</em>
          </h1>
          <span className="gl__divider" />
        </div>
        <p className="gl__intro">
          A decade of stories told through light, moment, and composition —
          across Ottawa and beyond.
        </p>
      </header>

      {/* SECTION B — CATEGORY FILTER TABS */}
      <nav className="gl__tabs">
        {CATEGORIES.map((cat) => {
          const isActive = cat.value === activeCategory;
          const href = cat.value
            ? `/galleries?category=${cat.value}`
            : "/galleries";
          return (
            <Link
              key={cat.label}
              href={href}
              className={`gl__tab ${isActive ? "gl__tabActive" : ""}`}
            >
              {cat.label}
            </Link>
          );
        })}
      </nav>

      {/* SECTION C — CONTENT */}
      {!activeCategory ? (
        // Overview: asymmetric category grid
        <section className="gl__grid">
          {OVERVIEW.map((cat) => {
            const match = items.find((g) => g?.category === cat.category);
            const bg = match?.coverImage || null;

            return (
              <Link
                key={cat.num}
                href={`/galleries?category=${cat.category}`}
                className={`catCard ${cat.className}`}
                style={{ backgroundColor: cat.fallback }}
              >
                {bg && (
                  <Image
                    src={bg}
                    alt={`${cat.name} ${cat.em} category`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    style={{ objectFit: "cover" }}
                  />
                )}
                <div className="catOverlay" />
                <div className="catArrow">→</div>
                <div className="catContent">
                  <span className="catNum">{cat.num}</span>
                  <h2 className={`catName ${garamond.className}`}>
                    {cat.name}
                    <em>{cat.em}</em>
                  </h2>
                  <span className="catCount">View collection</span>
                </div>
              </Link>
            );
          })}
        </section>
      ) : items.length === 0 ? (
        // Empty state
        <p className="gl__empty">No galleries in this category yet.</p>
      ) : (
        // Filtered gallery grid
        <section className="gl__galGrid">
          {items.map((item) => {
            const href = galleryHref(item);
            const inner = (
              <div className="galCardImg">
                {item.coverImage ? (
                  // Plain <img>: Cloudinary already serves optimized formats.
                  <img src={item.coverImage} alt={item.title} loading="lazy" />
                ) : (
                  <div className="galCardPlaceholder" />
                )}
                <div className="galCardOverlay">
                  <span className={`galCardTitle ${garamond.className}`}>
                    {item.title}
                  </span>
                  <span className="galCardView">
                    {href ? "View Gallery →" : "Coming soon"}
                  </span>
                </div>
              </div>
            );

            return href ? (
              <Link key={item._id} href={href} className="galCard">
                {inner}
              </Link>
            ) : (
              <div key={item._id} className="galCard galCard--disabled">
                {inner}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default GalleriesListing;
