import ZoomImage from "@/components/Home/HomePortfolio/ZoomImage";
import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import "./SingleService.css";
const SingleService = ({ data }) => {
  return (
    <Container>
      <Title text={data?.title} className={"service__title"} />
      <p className="price">STARTING AT ${data?.price}</p>
      <Button text={"Book Now"} className={"service__btn"} />
      <div className="single__image__container">
        {data?.featured1 && data?.featured2 && (
          <>
            <ZoomImage
              sizes="(min-width: 1440px) 357px, (min-width: 1000px) calc(23.33vw + 26px), 80vw"
              src={data?.featured1}
              maxWidth={"100%"}
              aspectRatio={"1/1.2"}
            />
            <ZoomImage
              sizes="(min-width: 1440px) 663px, (min-width: 1000px) calc(43.33vw + 48px), 80vw"
              src={data?.featured2}
              maxWidth={"100%"}
            />
          </>
        )}
      </div>
      <p className="service__description">{data?.description}</p>
    </Container>
  );
};

export default SingleService;
