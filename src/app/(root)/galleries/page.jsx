import HomeContact from "@/components/Home/HomeContact/HomeContact";
import GalleriesListing from "@/components/Portfolio/GalleriesListing/GalleriesListing";
import { getGalleries } from "@/service/storiesData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Portfolio | Rushdi Ashique — Ottawa Photographer" },
  description:
    "Browse the photography portfolio of Rushdi Ashique. Portraits, families, events, concerts, nature, landscapes and documentary photography in Ottawa.",
};

const GalleryPage = async ({ searchParams }) => {
  const category = searchParams?.category || null;

  // When a category is active, list only its galleries; otherwise pull a
  // wider set so the overview tiles can each find a matching cover image.
  const fetchData = await getGalleries(category, 1, 60);
  const { data } = fetchData;

  return (
    <>
      <GalleriesListing items={data || []} activeCategory={category} />
      <HomeContact />
    </>
  );
};

export default GalleryPage;
