import { garamond } from "@/constants/fonts";
import { limitText } from "@/libs/limitText";
import { getAbout } from "@/service/aboutService";
import Image from "next/image";
import Link from "next/link";
import "./HomeAbout.css";

const stats = [
  { number: "10+", label: "Years" },
  { number: "200+", label: "Stories" },
  { number: "12", label: "Countries" },
];

const HomeAbout = async () => {
  const res = await getAbout();
  const data = res?.data;

  const image = data?.photos || "";
  const bio =
    limitText(data?.text, 200) ||
    "A storyteller with a camera. Over a decade capturing emotion, light, and the human condition — from the streets of Ottawa to the hill tracts of Bangladesh.";

  return (
    <section className="homeabout__section">
      <div className="homeabout__image">
        {image ? (
          <Image
            src={image}
            alt="Rushdi Ashique"
            fill
            sizes="(max-width: 900px) 100vw, 45vw"
            className="homeabout__img"
            style={{ objectFit: "cover", objectPosition: "top center" }}
          />
        ) : (
          <span className="homeabout__placeholder" />
        )}
      </div>

      <div className="homeabout__content">
        <p className="homeabout__label">About</p>
        <h2 className={`homeabout__name ${garamond.className}`}>
          <span>Rushdi</span>
          <span className="homeabout__name-italic">Ashique</span>
        </h2>
        <p className="homeabout__bio">{bio}</p>

        <div className="homeabout__stats">
          {stats.map((stat) => (
            <div key={stat.label} className="homeabout__stat">
              <span className={`homeabout__stat-num ${garamond.className}`}>
                {stat.number}
              </span>
              <span className="homeabout__stat-label">{stat.label}</span>
            </div>
          ))}
        </div>

        <Link href="/about" className="homeabout__more">
          Read More
        </Link>
      </div>
    </section>
  );
};

export default HomeAbout;
