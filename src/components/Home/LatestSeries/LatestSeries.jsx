import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import { limitText } from "@/libs/limitText";
import { getFeaturedPortfolio } from "@/service/homeService";
import Link from "next/link";
import ZoomImage from "../HomePortfolio/ZoomImage";
import "./LatestSeries.css";
const LatestSeries = async () => {
  const res = await getFeaturedPortfolio();

  const data = res?.data;

  if (!data) {
    return null;
  }

  const supplemental = Array.isArray(data?.otherPhotos)
    ? data.otherPhotos
    : [];
  const multipleSrc = [
    data?.featured1,
    data?.featured2,
    data?.featured3,
    ...supplemental,
  ].filter(Boolean);

  return (
    <Container className={"latest__main__container"}>
      <div className="latest__series__container">
        <div className="latest__series_1">
          <Title
            text={"Latest Story : " + data?.title}
            styles={{ color: "white" }}
          />
          <ZoomImage
            sizes="(min-width: 1440px) 624px, (min-width: 1000px) calc(40vw + 56px), (min-width: 940px) 700px, calc(74.19vw + 17px)"
            aspectRatio="1/1"
            src={data?.featured1}
            multipleSrc={multipleSrc}
            // src={"/assets/photographer-3.jpg"}
            alt={""}
          />
        </div>
        <div className="latest__series_2">
          <p>{limitText(data?.description1, 500)}</p>
          <Link
            aria-label="View More"
            href={data?.slug ? `/stories/${data.slug}` : "/stories"}
          >
            <Button
              text={"View More"}
              btnStyles={{ backgroundColor: "white", color: "black" }}
            />
          </Link>
          <ZoomImage
            src={data?.featured2}
            multipleSrc={multipleSrc}
            // src={"/assets/photographer-4.jpg"}
            alt={""}
            sizes="(min-width: 1440px) 438px, (min-width: 1000px) calc(28.1vw + 39px), (min-width: 940px) 700px, calc(74.19vw + 17px)"
          />
        </div>
      </div>
    </Container>
  );
};

export default LatestSeries;
