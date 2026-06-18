import { garamond } from "@/constants/fonts";
import Image from "next/image";
import Link from "next/link";
import "./StoriesListing.css";

const getImage = (item) =>
  item?.image || item?.featured1 || "/assets/photographer-5.jpg";

const getDesc = (item) => item?.description || item?.description1 || "";

// The stories list API now returns createdAt, so dates render; this still
// guards against missing/invalid values for older payloads.
const fmtDate = (d) => {
  if (!d) return null;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toLocaleDateString("en-CA", { month: "long", year: "numeric" });
};

const StoriesListing = ({ items = [] }) => {
  const featured = items?.[0];
  const rest = items?.slice(1) || [];

  const featuredDate = fmtDate(featured?.createdAt);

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

      {/* SECTION B — FEATURED STORY */}
      {featured && (
        <Link href={`/stories/${featured?.slug}`} className="sl__featured">
          <Image
            src={getImage(featured)}
            alt={featured?.title || ""}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
          <div className="sl__featOverlay" />
          <div className="sl__featContent">
            <span className="sl__featBadge">Featured</span>
            <h2 className={`sl__featTitle ${garamond.className}`}>
              {featured?.title}
            </h2>
            <p className="sl__featDesc">{getDesc(featured).slice(0, 140)}…</p>
          </div>
          <div className="sl__featMeta">
            {featuredDate && (
              <span className="sl__featDate">{featuredDate}</span>
            )}
            <span className="sl__featLink">Read Story →</span>
          </div>
        </Link>
      )}

      {/* SECTION C — STORY GRID */}
      {rest.length > 0 && (
        <section className="sl__grid">
          {rest.map((item, i) => {
            const date = fmtDate(item?.createdAt);
            return (
              <Link
                key={item?._id || i}
                href={`/stories/${item?.slug}`}
                className={`sl__card ${i % 2 !== 0 ? "sl__cardFlipped" : ""}`}
              >
                <div className="sl__cardImg">
                  <Image
                    src={getImage(item)}
                    alt={item?.title || ""}
                    fill
                    sizes="(max-width: 768px) 100vw, 200px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
                <div className="sl__cardBody">
                  <div>
                    {date && <span className="sl__cardDate">{date}</span>}
                    <h3 className={`sl__cardTitle ${garamond.className}`}>
                      {item?.title}
                    </h3>
                    <p className="sl__cardExcerpt">
                      {getDesc(item).slice(0, 110)}…
                    </p>
                  </div>
                  <span className="sl__cardRead">Read Story →</span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default StoriesListing;
