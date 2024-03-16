import Link from "next/link";
import PortfolioCard from "../Home/HomePortfolio/PortfolioCard";
import Button from "../Shared/Button/Button";
import Container from "../Shared/Container/Container";
import Title from "../Shared/Title/Title";
import "./Portfolio.css";

const Portfolio = ({ items, pages, page, type = "galleries" }) => {
  return (
    <Container className="portfolio__container">
      <Title text={type} />
      <div className="portfolio__cards">
        {items?.map((item, i) => (
          <PortfolioCard
            key={item._id}
            item={item}
            href={`/${type}/${type === "stories" ? item?.slug : item?._id}`}
            // loading={loading}
            index={i}
          />
        ))}
      </div>
      {/* <LoadingSkeleton width={"25%"} itemCount={size} /> */}
      {page < pages && (
        <Link href={`/${type}?page=${page + 1}`}>
          <Button text="Load More" className={"portfolio__btn"} />
        </Link>
      )}
    </Container>
  );
};

export default Portfolio;
