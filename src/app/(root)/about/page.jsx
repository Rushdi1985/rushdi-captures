import AboutHero from "@/components/Home/About/AboutHero";
import HomeContact from "@/components/Home/HomeContact/HomeContact";
import CustomerReview from "@/components/Services/CustomerReview/CustomerReview";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "About | Rushdi Ashique — Ottawa Photographer" },
  description:
    "Learn about Rushdi Ashique, a professional photographer based in Ottawa, Ontario, Canada. Specializing in portraits, events, nature, and documentary photography.",
};

const AboutPage = async () => {
  return (
    <>
      <AboutHero />
      <CustomerReview />
      <HomeContact />
    </>
  );
};

export default AboutPage;
