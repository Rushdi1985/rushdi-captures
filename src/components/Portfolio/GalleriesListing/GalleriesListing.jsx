import { garamond } from "@/constants/fonts";
import Image from "next/image";
import Link from "next/link";
import "./GalleriesListing.css";

// Asymmetric category grid for the /galleries route. Categories are
// hardcoded for now (no DB category system yet); each card borrows a
// gallery image as its backdrop when one is available, otherwise it
// falls back to a solid tone.
const CATEGORIES = [
  {
    num: "01",
    name: "Portraits &",
    em: "Families",
    count: "Portraits & Families",
    href: "/galleries?category=portraits",
    fallback: "#2C2318",
    className: "catCard1",
  },
  {
    num: "02",
    name: "Events &",
    em: "Concert",
    count: "Events & Concert",
    href: "/galleries?category=events",
    fallback: "#24201A",
    className: "catCard2",
  },
  {
    num: "03",
    name: "Nature &",
    em: "Landscape",
    count: "Nature & Landscape",
    href: "/galleries?category=landscape",
    fallback: "#2C2318",
    className: "catCard3",
  },
  {
    num: "04",
    name: "Documentary &",
    em: "Strangers",
    count: "Documentary & Strangers",
    href: "/galleries?category=documentary",
    fallback: "#1C1510",
    className: "catCard4",
  },
];

const GalleriesListing = ({ items = [] }) => {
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

      {/* SECTION B — ASYMMETRIC CATEGORY GRID */}
      <section className="gl__grid">
        {CATEGORIES.map((cat, i) => {
          const bg = items?.[i]?.image || items?.[0]?.image || null;

          return (
            <Link
              key={cat.num}
              href={cat.href}
              className={`catCard ${cat.className}`}
              style={{ backgroundColor: cat.fallback }}
            >
              {bg && (
                <Image
                  src={bg}
                  alt={`${cat.count} category`}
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
    </div>
  );
};

export default GalleriesListing;
