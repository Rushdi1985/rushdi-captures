import { getGalleries } from "@/service/storiesData";
import { garamond } from "@/constants/fonts";
import Link from "next/link";
import PortfolioGrid from "./PortfolioGrid";
import "./HomePortfolio.css";

const categories = [
  {
    label: "Portraits",
    title: "Portraits & Families",
    category: "portraits",
    href: "/galleries?category=portraits",
  },
  {
    label: "Events",
    title: "Events & Concert",
    category: "events",
    href: "/galleries?category=events",
  },
  {
    label: "Landscape",
    title: "Nature & Landscape",
    category: "landscape",
    href: "/galleries?category=landscape",
  },
  {
    label: "Documentary",
    title: "Documentary",
    category: "documentary",
    href: "/galleries?category=documentary",
  },
];

const HomePortfolio = async () => {
  // Pull a wider set so each tile can find a cover from a matching category.
  const res = await getGalleries(null, 1, 60);
  const galleries = Array.isArray(res?.data) ? res.data : [];

  const cards = categories.map((category, index) => ({
    ...category,
    image:
      galleries.find((g) => g?.category === category.category)?.coverImage ||
      galleries[index]?.coverImage ||
      "",
  }));

  return (
    <section className="portfolio__section">
      <div className="portfolio__header">
        <div>
          <p className="portfolio__eyebrow">Work</p>
          <h2 className={`portfolio__title ${garamond.className}`}>
            <span>Selected</span>
            <span className="portfolio__title-italic">Portfolio</span>
          </h2>
        </div>
        <Link href="/galleries" className="portfolio__viewall">
          View All
        </Link>
      </div>

      <PortfolioGrid cards={cards} />
    </section>
  );
};

export default HomePortfolio;
