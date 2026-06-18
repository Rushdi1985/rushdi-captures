import { singleStory } from "@/service/storiesData";
import Image from "next/image";
import Link from "next/link";
import SingleStoryHeroText from "./SingleStoryHeroText";
import "./SinglePortfolio.css";

const SinglePortfolioHero = async ({ slug }) => {
  const { data } = await singleStory(slug);

  if (!data) return null;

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

      {/* PHOTO GRID */}
      <section className="story__grid">
        {data?.featured2 && (
          <div className="story__grid-img">
            <Image
              src={data.featured2}
              alt="featured image 2"
              fill
              sizes="(max-width: 982px) 100vw, 50vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        )}
        {data?.featured3 && (
          <div className="story__grid-img">
            <Image
              src={data.featured3}
              alt="featured image 3"
              fill
              sizes="(max-width: 982px) 100vw, 50vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        )}
      </section>

      {/* DESCRIPTION 2 + 3 */}
      {data?.description2 && (
        <div className="story__desc">
          <p>{data.description2}</p>
        </div>
      )}
      {data?.description3 && (
        <div className="story__desc">
          <p>{data.description3}</p>
        </div>
      )}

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
