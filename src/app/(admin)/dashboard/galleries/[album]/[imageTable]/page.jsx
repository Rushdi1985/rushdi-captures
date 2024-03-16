import { getImages } from "@/service/albumService";
import ImageTable from "./ImageTable";
// export async function generateStaticParams() {
//   const { data: images } = await getImages();

//   return images?.map((image) => ({
//     album: image?.albumId.join(""),
//     imageTable: image?._id,
//   }));
// }
export const revalidate = 0;
const ImageTablePage = async ({ params }) => {
  const { imageTable } = params;

  const data = await getImages(imageTable);

  return <>{<ImageTable data={data} />}</>;
};

export default ImageTablePage;
