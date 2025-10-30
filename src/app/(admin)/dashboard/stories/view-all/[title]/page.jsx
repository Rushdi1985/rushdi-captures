import { singleStory } from "@/service/storiesData";
import ImageView from "./ImageView";

const ViewImagesPage = async ({ params: { title } }) => {
  const { data } = await singleStory(title);

  return <ImageView data={data?.otherPhotos} story={data} />;
};

export default ViewImagesPage;
