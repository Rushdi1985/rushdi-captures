import HomeContact from "@/components/Home/HomeContact/HomeContact";
import Portfolio from "@/components/Portfolio/Portfolio";
import { getGalleries } from "@/service/storiesData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Portfolio | Rushdi Ashique — Ottawa Photographer" },
  description:
    "Browse the photography portfolio of Rushdi Ashique. Portraits, families, events, concerts, nature, landscapes and documentary photography in Ottawa.",
};

const GalleryPage = async ({ searchParams }) => {
  const page = +searchParams?.page || 1;
  const size = 9;
  const fetchData = await getGalleries(page, size);
  const { data, count } = fetchData;
  const pages = Math.ceil(count / size);

  return (
    <>
      <Portfolio items={data} pages={pages} page={page} />
      <HomeContact />
    </>
  );
};

export default GalleryPage;
