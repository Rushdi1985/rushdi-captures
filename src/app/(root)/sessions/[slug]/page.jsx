import Link from "next/link";
import { notFound } from "next/navigation";
import Photo from "@/components/Site/Photo/Photo";
import RichText from "@/components/Stories2/RichText";
import Estimator from "@/components/Sessions2/Estimator";
import Booking from "@/components/Sessions2/Booking";
import JsonLd from "@/components/Site/JsonLd";
import Button from "@/components/Site/Buttons/Button";
import { priceText } from "@/components/HomePage/Sections";
import { Container, Eyebrow } from "@/components/Site/Section/Section";
import { getSession, getSite, getStory, getCategoryPage } from "@/lib/server/content";
import { resolveBooking } from "@/lib/booking";
import { pageMetadata, serviceLd, breadcrumbLd } from "@/lib/seo";
import styles from "./session.module.css";

export async function generateMetadata({ params }) {
  const s = await getSession(params.slug);
  if (!s) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: `${s.name} — Photography Session in Ottawa`,
    description: s.summary || s.description,
    path: s.href,
    image: s.cover,
    noindex: s.isFixture,
  });
}

export default async function SessionPage({ params }) {
  const session = await getSession(params.slug);
  if (!session) notFound();
  const [site, article, category] = await Promise.all([
    getSite(),
    session.relatedArticle ? getStory(session.relatedArticle) : null,
    session.relatedCategory ? getCategoryPage(session.relatedCategory) : null,
  ]);
  const t = site.text.sessions;
  const booking = resolveBooking(session, site.settings);

  return (
    <article className={styles.page}>
      <JsonLd
        data={[
          session.isFixture ? null : serviceLd(session),
          breadcrumbLd([
            { name: "Home", href: "/" },
            { name: "Sessions", href: "/sessions" },
            { name: session.name, href: session.href },
          ]),
        ]}
      />
      <header className={styles.head}>
        <Container className={styles.headGrid}>
          <div>
            <nav aria-label="Breadcrumb" className={styles.crumbs}>
              <Link href="/sessions">Sessions</Link>
            </nav>
            <Eyebrow color="var(--forest)">{priceText(session)}</Eyebrow>
            <h1 className={styles.title}>{session.name}</h1>
            {session.summary && <p className={styles.summary}>{session.summary}</p>}
            <dl className={styles.facts}>
              {session.duration && (
                <div>
                  <dt>Duration</dt>
                  <dd>{session.duration}</dd>
                </div>
              )}
              <div>
                <dt>Investment</dt>
                <dd>{priceText(session)}</dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>Ottawa & surroundings</dd>
              </div>
            </dl>
          </div>
          {session.cover && (
            <div className={styles.cover}>
              <Photo src={session.cover} alt={session.name} sizes="(max-width: 900px) 100vw, 45vw" priority ratio={4 / 5} width={1200} />
            </div>
          )}
        </Container>
      </header>

      <Container className={styles.body}>
        <div className={styles.main}>
          {session.description && (
            <section className={styles.block} aria-labelledby="about-session">
              <h2 id="about-session" className={styles.h2}>
                About this session
              </h2>
              <div className={styles.prose}>
                <RichText text={session.description} />
              </div>
            </section>
          )}
          {session.includes.length > 0 && (
            <section className={styles.block} aria-labelledby="included">
              <h2 id="included" className={styles.h2}>
                What’s included
              </h2>
              <ul className={styles.ticks}>
                {session.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {booking.mode !== "inquiry" && (
            <section className={styles.block} aria-labelledby="book">
              <h2 id="book" className={styles.h2}>
                Choose a time
              </h2>
              <Booking booking={booking} sessionName={session.name} />
            </section>
          )}
          {(article || category) && (
            <section className={styles.block} aria-labelledby="related">
              <h2 id="related" className={styles.h2}>
                Before you book
              </h2>
              <div className={styles.related}>
                {article && (
                  <Button href={article.href} variant="outline" arrow>
                    Read: {article.title}
                  </Button>
                )}
                {category && (
                  <Button href={category.href || `/portfolio/${category.slug}`} variant="outline" arrow>
                    See {category.name}
                  </Button>
                )}
              </div>
            </section>
          )}
        </div>
        <aside className={styles.side} aria-label="Estimate and inquiry">
          <Estimator session={session} note={t.estimateNote} quoteText={t.quoteText} successMessage={site.text.contact.successMessage} />
        </aside>
      </Container>
    </article>
  );
}
