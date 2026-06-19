import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import HeroCloudinary from "@/components/Dashboard/DashboardHomePage/HeroCloudinary/HeroCloudinary";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { getHeroImage } from "@/service/homeService";
import "./hero.css";
const HeroPage = async () => {
  const data = await getHeroImage();

  return (
    <>
      <div className="hero">
        <AdminSectionHeader
          title="Hero Banner"
          subtitle="Manage the main homepage photo and text"
        />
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
