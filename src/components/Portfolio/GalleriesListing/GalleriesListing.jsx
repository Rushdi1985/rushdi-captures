import { garamond } from "@/constants/fonts";
import Link from "next/link";
import "./GalleriesListing.css";

// Human-readable labels for each category value. Any category present in the
// gallery data but missing here falls back to showing its raw value.
const LABELS = {
  portraits: { main: "Portraits &", italic: "Families" },
  events: { main: "Events &", italic: "Concert" },
  landscape: { main: "Nature &", italic: "Landscape" },
  documentary: { main: "Documentary", italic: "& Stories" },
  wedding: { main: "Wedding", italic: "Celebrations" },
  strangers: { main: "Strangers", italic: "Portraits" },
  other: { main: "Other", italic: "Work" },
};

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

const GalleriesListing = ({
  items = [],
  allGalleries = items,
  activeCategory = null,
}) => {
  // Derive unique categories from the full gallery set (not just the filtered
  // `items`) so the tabs + overview always reflect every category in the DB.
  const categoryMap = {};
  allGalleries.forEach((gallery) => {
    const cat = gallery.category;
    if (!cat || cat === "other") return;
    if (!categoryMap[cat]) {
      categoryMap[cat] = {
        value: cat,
        image: gallery.coverImage || gallery.image || null,
        count: 0,
      };
    }
    categoryMap[cat].count += 1;
    // Use the first gallery with an image as the tile background
    if (!categoryMap[cat].image && (gallery.coverImage || gallery.image)) {
      categoryMap[cat].image = gallery.coverImage || gallery.image;
    }
  });

  // Sort by count descending (most populated category gets hero spot)
  const categoryTiles = Object.values(categoryMap).sort(
    (a, b) => b.count - a.count
  );

  // Filter tabs derive from the same data, so a new category in the DB shows
  // up in both the tabs and the overview grid with zero code changes.
  const filterTabs = [
    { value: null, label: "All Work" },
    ...categoryTiles.map((cat) => ({
      value: cat.value,
      label: LABELS[cat.value]
        ? `${LABELS[cat.value].main} ${LABELS[cat.value].italic}`.trim()
        : cat.value,
    })),
  ];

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
        {filterTabs.map((cat) => {
          const isActive = cat.value === activeCategory;
          // Strangers has its own dedicated exhibition page; everything else
          // stays on the filtered gallery view.
          const href =
            cat.value === "strangers"
              ? "/strangers"
              : cat.value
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

      {/* Back to all work — shown on filtered category views */}
      {activeCategory && (
        <Link href="/galleries" className="backLink">
          ← All Work
        </Link>
      )}

      {/* SECTION C — CONTENT */}
      {!activeCategory ? (
        // Overview: dynamic category grid derived from gallery data
        <section className="catGrid">
          {categoryTiles.map((cat, i) => {
            const label = LABELS[cat.value] || { main: cat.value, italic: "" };
            const cardHref =
              cat.value === "strangers"
                ? "/strangers"
                : `/galleries?category=${cat.value}`;
            return (
              <Link
                key={cat.value}
                href={cardHref}
                className={`catCard ${i === 0 ? "catCardHero" : ""}`}
              >
                {cat.image && (
                  <img src={cat.image} alt="" className="catImg" />
                )}
                <div className="catOverlay" />
                <div className="catArrow">→</div>
                <div className="catContent">
                  <span className="catNum">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className={`catName ${garamond.className}`}>
                    {label.main}
                    {label.italic && <em>{label.italic}</em>}
                  </h2>
                  <span className="catCount">
                    {cat.count} {cat.count === 1 ? "gallery" : "galleries"}
                  </span>
                </div>
              </Link>
            );
          })}

          {categoryTiles.length === 0 && (
            <div className="emptyState">
              No galleries yet. Add galleries in the admin to populate this page.
            </div>
          )}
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
