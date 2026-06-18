import HomeContact from "@/components/Home/HomeContact/HomeContact";
import GalleriesListing from "@/components/Portfolio/GalleriesListing/GalleriesListing";
import { getGalleries } from "@/service/storiesData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Portfolio | Rushdi Ashique — Ottawa Photographer" },
  description:
    "Browse the photography portfolio of Rushdi Ashique. Portraits, families, events, concerts, nature, landscapes and documentary photography in Ottawa.",
};

const GalleryPage = async () => {
  const fetchData = await getGalleries(1, 12);
  const { data } = fetchData;

  return (
    <>
      <GalleriesListing items={data || []} />
      <HomeContact />
    </>
  );
};

export default GalleryPage;
