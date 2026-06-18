import { garamond } from "@/constants/fonts";
import { getStories } from "@/service/homeService";
import Image from "next/image";
import Link from "next/link";
import "./OtherProjects.css";

const OtherProjects = async ({ slug }) => {
  const res = await getStories(1, 3, slug);
  const data = res?.data;

  if (!data?.length) return null;

  return (
    <section className="other">
      <div className="other__head">
        <p className="other__label">More to Explore</p>
        <h2 className={`other__title ${garamond.className}`}>Other Stories</h2>
      </div>

      <div className="other__grid">
        {data.map((item, index) => (
          <Link
            key={item?._id || item?.slug || index}
            href={`/stories/${item?.slug}`}
            className="other__card"
          >
            <div className="other__card-img">
              <Image
                src={
                  item?.featured1 ||
                  item?.image ||
                  "/assets/photographer-5.jpg"
                }
                alt={item?.title || ""}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                style={{ objectFit: "cover" }}
              />
              <div className="other__card-overlay">
                <span className="other__card-cat">View Story</span>
                <span className={`other__card-title ${garamond.className}`}>
                  {item?.title}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default OtherProjects;
