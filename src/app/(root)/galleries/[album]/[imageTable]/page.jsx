import SingleGallery from "@/components/Portfolio/SingleGallery/SingleGallery";
import { getAlbum, getImages } from "@/service/albumService";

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
  const { album, imageTable } = params;

  const [{ data, albumTitle }, albumsRes] = await Promise.all([
    getImages(imageTable),
    getAlbum(album),
  ]);

  // [imageTable] is an Album id; its siblings are the other albums in the
  // same gallery ([album] === gallery id).
  const siblings = albumsRes?.data || [];
  const currentIndex = siblings.findIndex(
    (a) => a?._id === imageTable || a?._id?.toString() === imageTable
  );
  const current = currentIndex >= 0 ? siblings[currentIndex] : null;
  const prevGallery = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextGallery =
    currentIndex >= 0 ? siblings[currentIndex + 1] || null : null;

  const photos = (data || [])
    .filter((item) => item?.image)
    .map((item) => ({ image: item.image, title: item?.title || "" }));

  return (
    <SingleGallery
      title={albumTitle || current?.title || "Gallery"}
      parentTitle={albumsRes?.galleryTitle || "Portfolio"}
      category={albumsRes?.galleryCategory || null}
      description={current?.description || ""}
      photos={photos}
      prevGallery={prevGallery}
      nextGallery={nextGallery}
      albumParam={album}
    />
  );
};

export default ImageTablePage;
