import ZoomImage from "@/components/Home/HomePortfolio/ZoomImage";
import Button from "@/components/Shared/Button/Button";
import Title from "@/components/Shared/Title/Title";
import Link from "next/link";
import "./OtherProjects.css";
const OtherProjectCard = ({ item }) => {
  return (
    <div className="other__project__card">
      <ZoomImage
        src={item?.featured1}
        alt=""
        maxWidth={"100%"}
        sizes="(min-width: 1800px) 320px, (min-width: 1280px) calc(3.8vw + 252px), (min-width: 840px) calc(40vw - 30px), (min-width: 420px) 80vw, calc(20vw + 240px)"
      />
      <Link href={`/stories/${item?.slug}`}>
        <Title text={item?.title} className={"other__project__tittle"} />
        <Button text={"View More"} className={"other__portfolio__btn"} />
      </Link>
    </div>
  );
};

export default OtherProjectCard;
