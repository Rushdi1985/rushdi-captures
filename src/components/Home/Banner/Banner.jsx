import { getHeroImage } from "@/service/homeService";
import Image from "next/image";
import BannerContent from "./BannerContent";
import "./Banner.css";

const Banner = async () => {
  const res = await getHeroImage();
  const hero = res?.image;

  const backgroundPhoto =
    hero?.photos && hero.photos.length > 0
      ? hero.photos[hero.photos.length - 1]
      : "";

  const title = hero?.title || "Rushdi Ashique";
  const subtitle =
    hero?.subtitle ||
    "Photography & visual storytelling — capturing emotion, light, and the human condition.";

  return (
    <section className="banner__section">
      {backgroundPhoto ? (
        <Image
          src={backgroundPhoto}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="banner__image"
          style={{ objectFit: "cover", objectPosition: "center 30%" }}
        />
      ) : (
        <div className="banner__placeholder" />
      )}

      <div className="banner__overlay" />

      <BannerContent title={title} subtitle={subtitle} />

      <div className="banner__scroll">
        <span>Scroll</span>
        <span className="banner__scroll-line" />
      </div>
    </section>
  );
};

export default Banner;
