import { singleStory } from "@/service/storiesData";
import Image from "next/image";
import Link from "next/link";
import SingleStoryHeroText from "./SingleStoryHeroText";
import StoryGallery from "./StoryGallery";
import "./SinglePortfolio.css";

const SinglePortfolioHero = async ({ slug }) => {
  const { data } = await singleStory(slug);

  if (!data) return null;

  // featured1 is the hero background; show every other photo in the masonry.
  const allPhotos = [
    data?.featured2,
    data?.featured3,
    ...(Array.isArray(data?.otherPhotos) ? data.otherPhotos : []),
  ].filter(Boolean);

  return (
    <article className="story">
      {/* HERO */}
      <section className="story__hero">
        {data?.featured1 && (
          <Image
            src={data.featured1}
            alt={data?.title || "featured image"}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center" }}
          />
        )}
        <div className="story__hero-overlay" />
        <SingleStoryHeroText location={data?.location} title={data?.title} />
      </section>

      {/* DESCRIPTION 1 */}
      {data?.description1 && (
        <div className="story__desc">
          <p>{data.description1}</p>
        </div>
      )}

      {/* ALL STORY PHOTOS — CSS columns masonry + lightbox,
          with description2 / description3 interspersed */}
      <StoryGallery
        photos={allPhotos}
        description2={data?.description2}
        description3={data?.description3}
      />

      {/* BACK LINK */}
      <div className="story__back">
        <Link href="/stories" className="story__back-link">
          &larr; Back to Stories
        </Link>
      </div>
    </article>
  );
};

export default SinglePortfolioHero;
