import Banner from "@/components/Home/Banner/Banner";
import HomeAbout from "@/components/Home/HomeAbout/HomeAbout";
import HomeContact from "@/components/Home/HomeContact/HomeContact";
import HomePortfolio from "@/components/Home/HomePortfolio/HomePortfolio";
import ImageStrip from "@/components/Home/ImageStrip/ImageStrip";
import LatestSeries from "@/components/Home/LatestSeries/LatestSeries";
import { getSettings } from "@/service/settingsService";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Home - Rushdi",
  description: "Photography Home",
};

const HomePage = async () => {
  const settingsResult = await getSettings();
  const settings = settingsResult?.data || {};

  return (
    <>
      <Banner />
      <ImageStrip />
      <HomePortfolio />
      <LatestSeries />
      <HomeAbout />
      <HomeContact settings={settings} />
    </>
  );
};

export default HomePage;
