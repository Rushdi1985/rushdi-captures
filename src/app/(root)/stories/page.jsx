import Portfolio from "@/components/Portfolio/Portfolio";
import { getStories } from "@/service/homeService";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return {
    title: "Rusdhi - Stories",
    description: "Stories",
  };
}
const StoriesPage = async ({ searchParams }) => {
  const page = +searchParams?.page || 1;
  const size = 3;
  const fetchData = await getStories(page, size);
  const { data, count } = fetchData;
  const pages = Math.ceil(count / size);
  return (
    <div>
      <Portfolio items={data} pages={pages} page={page} type="stories" />
    </div>
  );
};

export default StoriesPage;
