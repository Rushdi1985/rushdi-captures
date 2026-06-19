import HomeContact from "@/components/Home/HomeContact/HomeContact";
import SinglePortfolioHero from "@/components/Portfolio/SinglePortfolio/SinglePortfolioHero";
import { getStories } from "@/service/homeService";
import { singleStory } from "@/service/storiesData";

export async function generateStaticParams() {
  const stories = await getStories();
  const slug = stories?.data;

  return slug?.map((item) => ({
    slug: item?.slug,
  }));
}

export const generateMetadata = async ({ params }) => {
  const { slug } = params;
  const { data } = await singleStory(slug);

  return {
    title: {
      absolute: `${
        data?.title || "Story"
      } | Rushdi Ashique — Ottawa Photographer`,
    },
    description:
      (data?.description1 || "") +
      (data?.description2 || "") +
      (data?.description3 || ""),
  };
};

const SingleStories = async ({ params: { slug } }) => {
  const [{ data }, allStories] = await Promise.all([
    singleStory(slug),
    getStories(),
  ]);

  const storiesList = allStories?.data || [];
  const currentIndex = storiesList.findIndex((s) => s?.slug === slug);
  let nextStory = storiesList[currentIndex + 1] || storiesList[0] || null;
  // Avoid teasing the story the reader is already on (single-story case).
  if (nextStory?.slug === slug) nextStory = null;

  // 2 more stories, excluding current and nextStory.
  const moreStories = storiesList
    .filter((s) => s?.slug !== slug && s?.slug !== nextStory?.slug)
    .slice(0, 2);

  return (
    <>
      <SinglePortfolioHero
        data={data}
        nextStory={nextStory}
        moreStories={moreStories}
      />
      <HomeContact />
    </>
  );
};

export default SingleStories;
