import Button from "@/components/Shared/Button/Button";
import Title from "@/components/Shared/Title/Title";
import { getStories } from "@/service/homeService";
import Link from "next/link";
import PortfolioCard from "../HomePortfolio/PortfolioCard";
import "./HomeServices.css";

const HomeServices = async () => {
  const res = await getStories(1, 3);
  const data = res?.data;
  const count = res?.count;

  return (
    data && (
      <div className="home__services__container">
        <Title text="Stories" styles={{ textAlign: "center" }} />
        <div className="home__services">
          {data?.map((item) => (
            // <Link
            //   href={`/portfolio/title/${item.title?.toLowerCase()}`}
            //   className="home__services__card"
            //   key={item.title}
            // >
            <PortfolioCard
              item={item}
              key={item.title}
              href={"/stories/" + item?.slug}
            />
            // </Link>
          ))}
        </div>
        {count > 3 && (
          <Link href={"/stories"}>
            <Button text="View More" className="portfolio__btn" />
          </Link>
        )}
      </div>
    )
  );
};

export default HomeServices;
