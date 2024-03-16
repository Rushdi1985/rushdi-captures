import { singleStory } from "@/service/storiesData";
import ImageView from "./ImageView";

const ViewImagesPage = async ({ params: { title } }) => {
  const { data } = await singleStory(title);

  return (
    <div>
      <ImageView data={data?.otherPhotos} />
    </div>
  );
};

export default ViewImagesPage;
