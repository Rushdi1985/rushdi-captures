import { getGalleries } from "@/service/storiesData";
import { garamond } from "@/constants/fonts";
import Link from "next/link";
import PortfolioGrid from "./PortfolioGrid";
import "./HomePortfolio.css";

const categories = [
  {
    label: "Portraits",
    title: "Portraits & Families",
    href: "/galleries?category=portraits",
  },
  {
    label: "Events",
    title: "Events & Concert",
    href: "/galleries?category=events",
  },
  {
    label: "Nature",
    title: "Nature & Landscape",
    href: "/galleries?category=landscape",
  },
  {
    label: "Story",
    title: "Documentary",
    href: "/galleries?category=documentary",
  },
];

const HomePortfolio = async () => {
  const res = await getGalleries(1, 4);
  const galleries = Array.isArray(res?.data) ? res.data : [];

  const cards = categories.map((category, index) => ({
    ...category,
    image: galleries[index]?.image || "",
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
