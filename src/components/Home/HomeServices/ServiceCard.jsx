import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { garamond } from "@/constants/fonts";
import { limitText } from "@/libs/limitText";
import "./HomeServices.css";
const ServiceCard = ({ item }) => {
  const characterLimit = 120;

  return (
    <div className="home__services__card">
      {item?.featured1 && (
        <OptimizeImage src={item.featured1} maxWidth={"100%"} sizes="100vw" />
      )}
      <h5 className={garamond.className}>{item?.title}</h5>
      <p>{limitText(item?.description1, characterLimit)}</p>
    </div>
  );
};

export default ServiceCard;
