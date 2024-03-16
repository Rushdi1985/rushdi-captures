import OtherProjects from "@/components/Portfolio/OtherProjects/OtherProjects";
import SinglePortfolioHero from "@/components/Portfolio/SinglePortfolio/SinglePortfolioHero";
import ContactForm from "@/components/Shared/ContactForm/ContactForm";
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
    title: data?.title,
    description: data?.description1 + data?.description2 + data?.description3,
  };
};

const SingleStories = ({ params: { slug } }) => {
  return (
    <>
      <SinglePortfolioHero {...{ slug }} />
      <OtherProjects slug={slug} />
      <ContactForm />
    </>
  );
};

export default SingleStories;
