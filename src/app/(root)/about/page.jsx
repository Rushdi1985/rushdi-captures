import Photo from "@/components/Site/Photo/Photo";
import RichText from "@/components/Stories2/RichText";
import Button from "@/components/Site/Buttons/Button";
import Reveal from "@/components/Site/Reveal/Reveal";
import { ApproachSteps, ClosingCta } from "@/components/HomePage/Sections";
import { Container, Eyebrow, Section, SectionHead } from "@/components/Site/Section/Section";
import { getAbout, getSite } from "@/lib/server/content";
import { consultationHref } from "@/lib/booking";
import { pageMetadata } from "@/lib/seo";
import { paragraphs, plainText } from "@/lib/text";
import styles from "./about.module.css";

export async function generateMetadata() {
  const about = await getAbout();
  return pageMetadata({
    title: "About Rushdi Ashique",
    description:
      about.shortBio || plainText(paragraphs(about.text)[0] || "") || "About Rushdi Ashique, photographer based in Ottawa, Ontario.",
    path: "/about",
    image: about.photo,
    type: "profile",
  });
}

export default async function AboutPage() {
  const [about, site] = await Promise.all([getAbout(), getSite()]);
  const t = site.text.about;
  return (
    <>
      <section className={styles.hero} aria-labelledby="about-title">
        <Container className={styles.grid}>
          <div className={styles.photoWrap}>
            {about.photo ? (
              <Photo src={about.photo} alt={about.photoAlt} sizes="(max-width: 900px) 100vw, 42vw" priority ratio={4 / 5} width={1200} className={styles.photo} />
            ) : (
              <div className={styles.photoEmpty} aria-hidden="true" />
            )}
            <span className={styles.frame} aria-hidden="true" />
          </div>
          <div className={styles.text}>
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h1 id="about-title" className={styles.title}>
              {t.title}
            </h1>
            {about.shortBio && <p className={styles.lede}>{about.shortBio}</p>}
            <div className={styles.bio}>
              {about.text ? <RichText text={about.text} /> : <p>A full biography is coming soon.</p>}
            </div>
            <div className={styles.actions}>
              <Button href="/portfolio" variant="solid" arrow>
                See the work
              </Button>
              <Button href="/contact" variant="outline">
                Say hello
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {about.process.length > 0 && (
        <Section tone="ink">
          <Container>
            <Reveal>
              <SectionHead eyebrow="Process" title={t.processTitle} accent="var(--ochre)" />
            </Reveal>
            <ApproachSteps steps={about.process} />
          </Container>
        </Section>
      )}

      {about.reviews.length > 0 && (
        <Section labelledBy="kind-words">
          <Container>
            <SectionHead id="kind-words" eyebrow="Kind words" title="From people I’ve photographed" accent="var(--rose)" />
            <ul className={styles.reviews}>
              {about.reviews.map((r) => (
                <li key={r.id} className={styles.review}>
                  {r.title && <p className={styles.reviewTitle}>{r.title}</p>}
                  <blockquote>
                    <p>{r.text}</p>
                  </blockquote>
                  <p className={styles.reviewAuthor}>
                    {r.authorName}
                    {r.authorRole && <span> · {r.authorRole}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <ClosingCta
        title={site.text.home.ctaTitle}
        text={site.text.home.ctaText}
        button={site.text.home.ctaButton}
        href={consultationHref(site.settings)}
        secondary={{ label: "Send a message", href: "/contact" }}
      />
    </>
  );
}
