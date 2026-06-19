import { getHighlights } from "@/service/homeService";
import { garamond } from "@/constants/fonts";
import Link from "next/link";
import "./HomeHighlights.css";

export default async function HomeHighlights() {
  const result = await getHighlights();
  const highlights = result?.data || [];

  if (!highlights.length) return null;

  // Sort by order field
  const sorted = [...highlights].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <section className="hlSection">
      <div className="hlHeader">
        <span className="hlLabel">Highlights</span>
        <div className="hlDivider" />
      </div>
      <div className="hlGrid">
        {sorted.map((item, i) => (
          <div key={item._id || i} className="hlCard">
            {item.image && (
              <div className="hlCardImg">
                <img src={item.image} alt={item.title} loading="lazy" />
              </div>
            )}
            <div className="hlCardBody">
              <h3 className={`hlCardTitle ${garamond.className}`}>
                {item.title}
              </h3>
              {item.description && (
                <p className="hlCardDesc">{item.description}</p>
              )}
              {item.ctaText && item.ctaLink && (
                <Link href={item.ctaLink} className="hlCardCta">
                  {item.ctaText} →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
