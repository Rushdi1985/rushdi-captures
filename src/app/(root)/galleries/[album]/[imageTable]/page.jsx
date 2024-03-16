import ImageTable from "@/app/(admin)/dashboard/galleries/[album]/[imageTable]/ImageTable";
import { getImages } from "@/service/albumService";
// export async function generateStaticParams() {
//   const { data: images } = await getImages();

//   return images?.map((user) => ({
//     album: user?.albumId.join(""),
//     imageTable: user?._id,
//   }));
// }
export async function generateMetadata({ params }) {
  const { imageTable } = params;
  const { data } = await getImages(imageTable);
  return {
    title: data?.title || "Image Table",
    description: data?.description || "Image Table",
  };
}
const ImageTablePage = async ({ params }) => {
  const { imageTable } = params;
  const data = await getImages(imageTable);

  return <>{<ImageTable data={data} isAdmin={false} />}</>;
};

export default ImageTablePage;
