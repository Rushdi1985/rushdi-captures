import ZoomImage from "@/components/Home/HomePortfolio/ZoomImage";
import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import { garamond } from "@/constants/fonts";
import { singleStory } from "@/service/storiesData";
import Link from "next/link";
import { ImZoomIn } from "react-icons/im";
import "./SinglePortfolio.css";

const SinglePortfolioHero = async ({ slug }) => {
  const { data } = await singleStory(slug);

  const multipleSrc = [
    data?.featured1,
    data?.featured2,
    data?.featured3,
    ...data?.otherPhotos,
  ];

  return (
    <Container>
      <Title
        ish1={true}
        text={data?.title}
        className={`${garamond.className} single__portfolio__title`}
      />
      <p className="project__description">{data?.description1}</p>
      <div className="btn__container">
        <address>{data?.location}</address>
        <Link href={"/contact"}>
          <Button text="Contact Me" className={"portfolio__btn"} />
        </Link>
      </div>
      <div className="project__img__container">
        <div className="project__img">
          <ZoomImage
            src={data?.featured1}
            multipleSrc={multipleSrc}
            alt={"featured image 1"}
            sizes="(min-width: 1440px) 1080px, calc(75vw + 15px)"
            aspectRatio="16/9"
            priority={true}
            maxWidth={"100%"}
          />
          <ImZoomIn />
        </div>
        <div className="project__img">
          <ZoomImage
            src={data?.featured2}
            multipleSrc={multipleSrc}
            alt="featured image 2"
            sizes="(min-width: 1440px) 530px, (min-width: 780px) calc(35.63vw + 24px), 80vw"
            priority={true}
            maxWidth={"100%"}
          />
          <ImZoomIn />
        </div>
        <div className="project__img">
          <ZoomImage
            src={data?.featured3}
            multipleSrc={multipleSrc}
            alt="featured image 3"
            aspectRatio="3/4"
            priority={true}
            sizes="(min-width: 1440px) 530px, (min-width: 780px) calc(35.63vw + 24px), 80vw"
            maxWidth={"100%"}
          />
          <ImZoomIn />
        </div>
      </div>
      <p className="project__description">{data?.description2}</p>
      <p className="project__description">{data?.description3}</p>
    </Container>
  );
};

export default SinglePortfolioHero;
