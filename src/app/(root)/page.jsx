import Banner from "@/components/Home/Banner/Banner";
import HomeAbout from "@/components/Home/HomeAbout/HomeAbout";
import HomeContact from "@/components/Home/HomeContact/HomeContact";
import HomePortfolio from "@/components/Home/HomePortfolio/HomePortfolio";
import ImageStrip from "@/components/Home/ImageStrip/ImageStrip";
import LatestSeries from "@/components/Home/LatestSeries/LatestSeries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Home - Rushdi",
  description: "Photography Home",
};

const HomePage = () => {
  return (
    <>
      <Banner />
      <ImageStrip />
      <HomePortfolio />
      <LatestSeries />
      <HomeAbout />
      <HomeContact />
    </>
  );
};

export default HomePage;
