import { garamond } from "@/constants/fonts";
import { limitText } from "@/libs/limitText";
import { getFeaturedPortfolio } from "@/service/homeService";
import Image from "next/image";
import Link from "next/link";
import "./LatestSeries.css";

const LatestSeries = async () => {
  const res = await getFeaturedPortfolio();
  const data = res?.data;

  if (!data) {
    return null;
  }

  const image = data?.featured1 || data?.featured2 || data?.featured3 || "";
  const href = data?.slug ? `/stories/${data.slug}` : "/stories";

  return (
    <section className="latest__section">
      <div className="latest__image">
        {image ? (
          <Image
            src={image}
            alt={data?.title || ""}
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
            className="latest__img"
            style={{ objectFit: "cover", objectPosition: "center" }}
          />
        ) : (
          <span className="latest__placeholder" />
        )}
        <span className="latest__badge">Latest Story</span>
      </div>

      <div className="latest__content">
        <p className="latest__label">Featured</p>
        <span className="latest__divider" />
        <h2 className={`latest__title ${garamond.className}`}>{data?.title}</h2>
        <p className="latest__desc">{limitText(data?.description1, 280)}</p>
        <Link href={href} className="latest__btn">
          Read the Story
        </Link>
      </div>
    </section>
  );
};

export default LatestSeries;
