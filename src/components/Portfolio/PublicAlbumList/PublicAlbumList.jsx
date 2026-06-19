import { garamond } from "@/constants/fonts";
import Link from "next/link";
import "./PublicAlbumList.css";

// Human-readable labels for gallery categories, used in the breadcrumb.
const CATEGORY_LABELS = {
  portraits: "Portraits & Families",
  events: "Events & Concert",
  landscape: "Nature & Landscape",
  documentary: "Documentary",
  wedding: "Wedding",
  strangers: "Strangers",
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

const PublicAlbumList = ({
  albums = [],
  galleryTitle = "Portfolio",
  category = null,
  galleryId,
}) => {
  return (
    <div className="pal">
      {/* SECTION A — HEADER */}
      <header className="pal__header">
        <div className="pal__headerLeft">
          <nav className="pal__breadcrumb">
            <Link href="/galleries">Portfolio</Link>
            <span className="pal__breadSep">/</span>
            {category && (
              <>
                <Link href={`/galleries?category=${category}`}>
                  {CATEGORY_LABELS[category] || category}
                </Link>
                <span className="pal__breadSep">/</span>
              </>
            )}
            <span className="pal__breadCurrent">{galleryTitle}</span>
          </nav>
          <h1 className={`pal__title ${garamond.className}`}>
            {renderTitle(galleryTitle)}
          </h1>
          <div className="pal__divider" />
        </div>
        <span className="pal__count">
          {albums.length} {albums.length === 1 ? "album" : "albums"}
        </span>
      </header>

      {/* SECTION B — ALBUM GRID */}
      {albums.length === 0 ? (
        <p className="pal__empty">No albums in this gallery yet.</p>
      ) : (
        <section className="pal__grid">
          {albums.map((album) => (
            <Link
              key={album._id}
              href={`/galleries/${galleryId}/${album._id}`}
              className="pal__card"
            >
              <div className="pal__cardImg">
                {album.image ? (
                  // Plain <img>: Cloudinary already serves optimized formats.
                  <img src={album.image} alt={album.title} loading="lazy" />
                ) : (
                  <div className="pal__cardPlaceholder" />
                )}
                <div className="pal__cardOverlay">
                  <span className={`pal__cardOverlayTitle ${garamond.className}`}>
                    {album.title}
                  </span>
                </div>
              </div>
              <div className="pal__cardInfo">
                <span className={`pal__cardTitle ${garamond.className}`}>
                  {album.title}
                </span>
                {album.featured && <span className="pal__cardBadge">Cover</span>}
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* BACK LINK */}
      <nav className="pal__back">
        <Link href="/galleries" className="pal__backLink">
          ← Back to Portfolio
        </Link>
      </nav>
    </div>
  );
};

export default PublicAlbumList;
