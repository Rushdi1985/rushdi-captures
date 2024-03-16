import PortfolioCard from "@/components/Home/HomePortfolio/PortfolioCard";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";

import { getStories } from "@/service/homeService";
import "./OtherProjects.css";

const OtherProjects = async ({ slug }) => {
  const res = await getStories(1, 3, slug);
  const data = res?.data;
  return (
    <Container className={"other__projects__container"}>
      <Title
        text="OTHER 
      Stories"
        className={"other__project__tittle__main"}
      />
      <div className="other__project__cards">
        {data?.map((item, index) => (
          <PortfolioCard href={item?.slug} key={index} item={item} />
        ))}
      </div>
    </Container>
  );
};

export default OtherProjects;
