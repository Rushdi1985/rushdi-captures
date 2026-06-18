import AboutHero from "@/components/Home/About/AboutHero";
import CustomerReview from "@/components/Services/CustomerReview/CustomerReview";
import ContactForm from "@/components/Shared/ContactForm/ContactForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About - Rushdi",
  description: "About",
};

const AboutPage = async () => {
  return (
    <>
      <AboutHero />
      <CustomerReview />
      <ContactForm />
    </>
  );
};

export default AboutPage;
