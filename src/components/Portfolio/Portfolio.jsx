import { garamond } from "@/constants/fonts";
import Image from "next/image";
import Link from "next/link";
import "./Portfolio.css";

const Portfolio = ({ items, pages, page, type = "galleries" }) => {
  const isStories = type === "stories";

  return (
    <>
      <header className="port__header">
        <p className="port__breadcrumb">
          Home / {isStories ? "Stories" : "Portfolio"}
        </p>
        <h1 className={`port__title ${garamond.className}`}>
          {isStories ? "Stories" : "Portfolio"}
        </h1>
        <p className="port__subtitle">
          {isStories
            ? "Visual narratives from around the world"
            : "A curated collection of work across portraits, events, landscapes, and documentary"}
        </p>
      </header>

      <section className={`port__grid ${isStories ? "port__grid--stories" : ""}`}>
        {items?.map((item) => {
          const href = `/${type}/${isStories ? item?.slug : item?._id}`;
          const src =
            item?.image ||
            item?.featured1 ||
            "/assets/photographer-5.jpg";

          return (
            <Link key={item._id} href={href} className="port__card">
              <div
                className={`port__card-img ${
                  isStories ? "port__card-img--stories" : ""
                }`}
              >
                <Image
                  src={src}
                  alt={item?.title || ""}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: "cover" }}
                />
                <div className="port__card-overlay">
                  <span className="port__card-cat">
                    View {isStories ? "Story" : "Gallery"}
                  </span>
                  <span className={`port__card-title ${garamond.className}`}>
                    {item?.title}
                  </span>
                </div>
              </div>

              {isStories && (
                <div className="port__card-info">
                  <h3 className={`port__card-info-title ${garamond.className}`}>
                    {item?.title}
                  </h3>
                  <p className="port__card-desc">
                    {(item?.description1 || item?.description || "").slice(0, 100)}
                    …
                  </p>
                </div>
              )}
            </Link>
          );
        })}
      </section>

      {page < pages && (
        <div className="port__more">
          <Link href={`/${type}?page=${page + 1}`} className="port__more-btn">
            Load More
          </Link>
        </div>
      )}
    </>
  );
};

export default Portfolio;
