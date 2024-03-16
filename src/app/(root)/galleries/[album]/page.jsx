import Album from "@/components/Shared/Album/Album";
import { getAlbum } from "@/service/albumService";

// export async function generateStaticParams() {
//   const data = await getAlbum();
//   const albumParams = data?.data;
//   return albumParams?.map((album) => ({
//     album: album._id,
//   }));
// }
export async function generateMetadata({ params }) {
  const { album } = params;
  const res = await getAlbum(album);

  const data = res?.data;

  return {
    title: data?.title || "Album",
    description: data?.description || "Album",
  };
}

const AlbumPage = async ({ params: { album } }) => {
  const data = await getAlbum(album);

  return <>{<Album isAdmin={false} data={data} />}</>;
};

export default AlbumPage;
