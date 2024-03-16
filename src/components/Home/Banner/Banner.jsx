import HeroText from "@/components/Shared/HeroText/HeroText";

import { getHeroImage } from "@/service/homeService";
import "./Banner.css";

const Banner = async () => {
  const data = await getHeroImage();

  return (
    <section
      style={{
        backgroundImage: `linear-gradient(
      180deg,
      rgba(0, 0, 0, 0.5) 0%,
      rgba(0, 0, 0, 0.5) 100%
    ), url(${data?.image?.photos[data?.image?.photos?.length - 1 || 0]})`,
      }}
      className="banner__section"
    >
      <HeroText h4="PHOTOGRAPHER" h1="RUSHDI ASHIQUE" btn="View More" />
    </section>
  );
};

export default Banner;
