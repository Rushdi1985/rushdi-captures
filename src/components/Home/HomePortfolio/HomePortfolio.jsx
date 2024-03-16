import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";

import Button from "@/components/Shared/Button/Button";
import { getGalleries } from "@/service/storiesData";
import Link from "next/link";
import "./HomePortfolio.css";
import PortfolioCard from "./PortfolioCard";

const HomePortfolio = async () => {
  const res = await getGalleries();
  const data = res?.data;
  const count = res?.count;

  return (
    <Container className={"home__portfolio__container"}>
      <Title text="Galleries" styles={{ textAlign: "center" }} />
      <div className="portfolio__cards">
        {data?.length > 0 &&
          data.map((item) => <PortfolioCard key={item?._id} item={item} />)}
      </div>
      <Link href={"/galleries"}>
        <Button text="View More" className={"portfolio__btn"} />
      </Link>
    </Container>
  );
};

export default HomePortfolio;
