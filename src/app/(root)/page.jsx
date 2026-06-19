import Banner from "@/components/Home/Banner/Banner";
import HomeAbout from "@/components/Home/HomeAbout/HomeAbout";
import HomeContact from "@/components/Home/HomeContact/HomeContact";
import HomeHighlights from "@/components/Home/HomeHighlights/HomeHighlights";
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Person",
                "@id": "https://www.rushdicaptures.com/#person",
                name: "Rushdi Ashique",
                jobTitle: "Professional Photographer",
                url: "https://www.rushdicaptures.com",
                sameAs: [
                  "https://www.instagram.com/rushdicaptures",
                  "https://www.facebook.com/rushdicaptures",
                ],
              },
              {
                "@type": "LocalBusiness",
                "@id": "https://www.rushdicaptures.com/#business",
                name: "Rushdi Ashique Photography",
                image: "https://www.rushdicaptures.com/og-image.jpg",
                url: "https://www.rushdicaptures.com",
                telephone: "+16132201165",
                email: "rushdi.ashique@gmail.com",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Ottawa",
                  addressRegion: "ON",
                  addressCountry: "CA",
                },
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: "45.4215",
                  longitude: "-75.6972",
                },
                priceRange: "$$",
                description:
                  "Professional photographer based in Ottawa, Ontario. Specialising in portraits, families, events, concerts, nature, and documentary photography.",
              },
            ],
          }),
        }}
      />
      <Banner />
      <ImageStrip />
      <HomePortfolio />
      <HomeHighlights />
      <LatestSeries />
      <HomeAbout />
      <HomeContact settings={settings} />
    </>
  );
};

export default HomePage;
