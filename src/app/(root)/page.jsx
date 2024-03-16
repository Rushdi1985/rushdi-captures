import GalleryHomeSection from "@/components/Gallery/GalleryHomeSection";
import AboutHome from "@/components/Home/AboutHome/AboutHome";
import Banner from "@/components/Home/Banner/Banner";
import HomePortfolio from "@/components/Home/HomePortfolio/HomePortfolio";
import HomeServices from "@/components/Home/HomeServices/HomeServices";
import LatestSeries from "@/components/Home/LatestSeries/LatestSeries";
import ContactForm from "@/components/Shared/ContactForm/ContactForm";
import Container from "@/components/Shared/Container/Container";

export const metadata = {
  title: "Home - Rushdi",
  description: "Photography Home",
};

const HomePage = () => {
  return (
    <>
      <Banner />
      {/* Image Slider */}
      <GalleryHomeSection />
      {/* Galleries */}
      <HomePortfolio />
      <LatestSeries />
      <Container>
        {/* Stories */}
        <HomeServices />
      </Container>
      <AboutHome />
      <ContactForm />
    </>
  );
};

export default HomePage;
