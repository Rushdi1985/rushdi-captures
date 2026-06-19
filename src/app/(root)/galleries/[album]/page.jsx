import PublicAlbumList from "@/components/Portfolio/PublicAlbumList/PublicAlbumList";
import { getAlbum } from "@/service/albumService";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { album } = params;
  const res = await getAlbum(album);
  const title = res?.galleryTitle || "Gallery";

  return {
    title: { absolute: `${title} | Rushdi Ashique — Ottawa Photographer` },
    description: `Browse the ${title} albums by Rushdi Ashique, Ottawa photographer.`,
  };
}

const AlbumPage = async ({ params: { album } }) => {
  const result = await getAlbum(album);

  return (
    <PublicAlbumList
      albums={result?.data || []}
      galleryTitle={result?.galleryTitle || "Portfolio"}
      category={result?.galleryCategory || null}
      galleryId={album}
    />
  );
};

export default AlbumPage;
