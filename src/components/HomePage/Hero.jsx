import Photo from "@/components/Site/Photo/Photo";
import Button from "@/components/Site/Buttons/Button";
import styles from "./Hero.module.css";

export default function Hero({ hero, text, bookingHref }) {
  const [first, ...rest] = (hero.title || "Rushdi Ashique").split(" ");
  return (
    <section className={`${styles.hero} ${hero.photo ? "" : styles.fallback}`} aria-labelledby="hero-title">
      {hero.photo && (
        <div className={`${styles.media} ${styles.zoom}`}>
          <Photo
            src={hero.photo}
            alt=""
            sizes="100vw"
            priority
            ratio={16 / 9}
            width={2048}
            position={hero.focalPoint}
          />
        </div>
      )}
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.content}>
        <div>
          {text.heroEyebrow && <p className={styles.eyebrow}>{text.heroEyebrow}</p>}
          <h1 id="hero-title" className={styles.title}>
            {first}
            {rest.length > 0 && <span>{rest.join(" ")}</span>}
          </h1>
        </div>
        <div className={styles.side}>
          <p className={styles.tagline}>{hero.tagline}</p>
          <div className={styles.actions}>
            <Button href="/portfolio" variant="light" arrow>
              {text.heroPrimaryCta}
            </Button>
            <Button href={bookingHref} variant="outlineLight">
              {text.heroSecondaryCta}
            </Button>
          </div>
        </div>
      </div>
      <span className={styles.scroll} aria-hidden="true" />
    </section>
  );
}
