import HeroText from "@/components/Shared/HeroText/HeroText";

import { getHeroImage } from "@/service/homeService";
import "./Banner.css";

const Banner = async () => {
  const data = await getHeroImage();
  const hero = data?.image;

  const backgroundPhoto =
    hero?.photos && hero.photos.length > 0
      ? hero.photos[hero.photos.length - 1]
      : "";

  const style = backgroundPhoto
    ? {
        backgroundImage: `linear-gradient(
      180deg,
      rgba(0, 0, 0, 0.5) 0%,
      rgba(0, 0, 0, 0.5) 100%
    ), url(${backgroundPhoto})`,
      }
    : {};

  return (
    <section style={style} className="banner__section">
      <HeroText
        h4={hero?.subtitle || "PHOTOGRAPHER"}
        h1={hero?.title || "RUSHDI ASHIQUE"}
        btn={hero?.ctaText || "View More"}
        href={hero?.ctaLink || "/#gallery"}
      />
    </section>
  );
};

export default Banner;
