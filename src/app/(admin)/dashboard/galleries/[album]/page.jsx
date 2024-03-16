import { getAlbum } from "@/service/albumService";
import Album from "../../../../../components/Shared/Album/Album";
// export async function generateStaticParams() {
//   const data = await getAlbum();
//   const albumParams = data?.data;
//   return albumParams?.map((album) => ({
//     album: album._id,
//   }));
// }
const DashboardAlbumPage = async ({ params: { album } }) => {
  const res = await getAlbum(album);
  const data = res;
  return <>{!!data && <Album data={data} />}</>;
};

export default DashboardAlbumPage;
