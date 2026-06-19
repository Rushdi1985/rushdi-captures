import { garamond } from "@/constants/fonts";
import { getAbout } from "@/service/aboutService";
import Image from "next/image";
import AboutBio from "./AboutBio";
import "./AboutHero.css";

const AboutHero = async () => {
  const res = await getAbout();
  const data = res?.data;

  if (!data) return null;

  return (
    <>
      {/* SECTION A — Hero */}
      <section className="about__hero">
        {data?.photos ? (
          <Image
            src={data.photos}
            alt="Rushdi Ashique"
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "top center" }}
          />
        ) : (
          <div className="about__hero-placeholder" />
        )}
        <div className="about__hero-overlay" />
        <div className="about__hero-content">
          <span className="about__hero-label">About</span>
          <h1 className={`about__hero-title ${garamond.className}`}>
            Rushdi Ashique
          </h1>
          <span className="about__hero-location">Ottawa, Ontario</span>
        </div>
      </section>

      {/* SECTION B — Bio split */}
      <section className="about__bio">
        <div className="about__bio-photo">
          {data?.photos && (
            <Image
              src={data.photos}
              alt="Rushdi Ashique"
              fill
              sizes="(max-width: 900px) 100vw, 40vw"
              style={{ objectFit: "cover", objectPosition: "top" }}
            />
          )}
        </div>
        <AboutBio text={data?.text} />
      </section>

      {/* SECTION C — How it works */}
      <div className="aboutProcess">
        <div className="aboutProcessLabel">How it works</div>
        <div className="aboutProcessSteps">
          {[
            {
              num: "01",
              title: "Free consultation",
              desc: "A 30-minute call to understand your vision, timeline, and what matters most.",
            },
            {
              num: "02",
              title: "We plan together",
              desc: "Location, timing, mood — every detail considered to tell your story well.",
            },
            {
              num: "03",
              title: "You receive your images",
              desc: "Fully edited, delivered within 2 weeks. Yours to keep, share, and treasure.",
            },
          ].map((step) => (
            <div key={step.num} className="aboutProcessStep">
              <span className="aboutProcessNum">{step.num}</span>
              <div>
                <div className="aboutProcessTitle">{step.title}</div>
                <div className="aboutProcessDesc">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AboutHero;
