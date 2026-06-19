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

  // Always pull the full set so the filter tabs + overview tiles can see every
  // category in the DB; the displayed grid is then narrowed to the active one.
  const fetchData = await getGalleries(null, 1, 60);
  const all = fetchData?.data || [];

  const items = category
    ? all.filter((g) => g?.category === category)
    : all;

  return (
    <>
      <GalleriesListing
        items={items}
        allGalleries={all}
        activeCategory={category}
      />
      <HomeContact />
    </>
  );
};

export default GalleryPage;
