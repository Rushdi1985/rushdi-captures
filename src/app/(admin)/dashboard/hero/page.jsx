import HeroCloudinary from "@/components/Dashboard/DashboardHomePage/HeroCloudinary/HeroCloudinary";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import Title from "@/components/Shared/Title/Title";
import { getHeroImage } from "@/service/homeService";
import "./hero.css";
const HeroPage = async () => {
  const data = await getHeroImage();

  return (
    <>
      <div className="hero">
        <Title ish1={true} text={"Hero Image"} />
        <Title text={"Current Image"} />
        {data && (
          <>
            {data?.image?.photos?.[0] && (
              <OptimizeImage
                aspectRatio="16/9"
                maxWidth={"100%"}
                relativeClass={"dashboard_hero_img"}
                sizes="(min-width: 940px) 700px, calc(74.19vw + 17px)"
                src={data?.image?.photos?.[0]}
              />
            )}
          </>
        )}
        <HeroCloudinary data={data} />
      </div>{" "}
    </>
  );
};

export default HeroPage;
