import StoryEdit from "@/app/(admin)/dashboard/galleries/StoryEdit";
import Title from "@/components/Shared/Title/Title";
import { limitText } from "@/libs/limitText";
import Link from "next/link";
import ZoomImage from "./ZoomImage";

const PortfolioCard = ({ item, href, isAdmin = false }) => {
  let link = `/galleries/${item?._id}`;
  if (!!href) {
    link = href;
  }

  const characterLimit = 260;

  return (
    <div className="portfolio__card">
      <ZoomImage
        src={item?.featured1 || item?.image || "/assets/photographer-5.jpg"}
        alt={item?.title}
        priority={true}
      />

      <Link href={link}>
        <Title
          limitTextFn={(text) => limitText(text, 20)}
          text={item?.title}
          styles={{ fontSize: "25px" }}
        />
        <p>
          {limitText(
            item?.text || item?.description || item?.description1 || "",
            characterLimit
          )}
        </p>
      </Link>
      {isAdmin && <StoryEdit item={item} />}
    </div>
  );
};

export default PortfolioCard;
