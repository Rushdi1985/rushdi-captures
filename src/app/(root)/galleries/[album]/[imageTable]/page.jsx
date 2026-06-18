import SingleGallery from "@/components/Portfolio/SingleGallery/SingleGallery";
import { getImages } from "@/service/albumService";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { imageTable } = params;
  const { albumTitle } = await getImages(imageTable);
  const title = albumTitle || "Gallery";
  return {
    title: { absolute: `${title} | Rushdi Ashique — Ottawa Photographer` },
    description: `Photography gallery${
      albumTitle ? ` — ${albumTitle}` : ""
    } by Rushdi Ashique, Ottawa photographer.`,
  };
}

const ImageTablePage = async ({ params }) => {
  const { imageTable } = params;
  const { data, albumTitle } = await getImages(imageTable);

  return (
    <SingleGallery
      title={albumTitle || "Gallery"}
      description=""
      images={data || []}
    />
  );
};

export default ImageTablePage;
