import StoriesListing from "@/components/Portfolio/StoriesListing/StoriesListing";
import { getStories } from "@/service/homeService";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Stories | Rushdi Ashique — Ottawa Photographer" },
  description:
    "Visual stories and photo essays by Rushdi Ashique. Documentary photography from Ottawa, Bangladesh, and beyond.",
};

const StoriesPage = async () => {
  const fetchData = await getStories(1, 50);
  const { data } = fetchData;

  return <StoriesListing items={data || []} />;
};

export default StoriesPage;
