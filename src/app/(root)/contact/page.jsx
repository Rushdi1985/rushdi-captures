import InquiryForm from "@/components/Contact2/InquiryForm";
import Button from "@/components/Site/Buttons/Button";
import { Container, Eyebrow } from "@/components/Site/Section/Section";
import { getSite, listSessions } from "@/lib/server/content";
import { consultationHref } from "@/lib/booking";
import { pageMetadata } from "@/lib/seo";
import styles from "./contact.module.css";

export async function generateMetadata() {
  const { text } = await getSite();
  return pageMetadata({
    title: "Contact",
    description: `${text.contact.intro} Rushdi Ashique, photographer in Ottawa, Ontario.`,
    path: "/contact",
  });
}

export default async function ContactPage({ searchParams }) {
  const [site, sessions] = await Promise.all([getSite(), listSessions()]);
  const t = site.text.contact;
  const s = site.settings;
  const type = ["general", "consultation", "session"].includes(searchParams?.type) ? searchParams.type : "general";
  const session = sessions.find((x) => x.slug === searchParams?.session) || null;
  const consult = consultationHref(s);
  return (
    <section className={styles.page} aria-labelledby="contact-title">
      <Container className={styles.grid}>
        <div className={styles.aside}>
          <Eyebrow>Contact</Eyebrow>
          <h1 id="contact-title" className={styles.title}>
            {t.title}
          </h1>
          <p className={styles.intro}>{t.intro}</p>
          <dl className={styles.details}>
            {s.location && (
              <div>
                <dt>Based in</dt>
                <dd>{s.location}</dd>
              </div>
            )}
            {s.email && (
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </dd>
              </div>
            )}
            {s.phone && (
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>
                </dd>
              </div>
            )}
          </dl>
          {/^https:/.test(consult) && (
            <div className={styles.consult}>
              <p>Prefer to talk first?</p>
              <Button href={consult} variant="outline" arrow>
                Schedule a free consultation
              </Button>
            </div>
          )}
        </div>
        <div className={styles.card}>
          {session && (
            <p className={styles.regarding}>
              About: <strong>{session.name}</strong>
            </p>
          )}
          <InquiryForm
            initialType={type}
            session={session}
            successMessage={t.successMessage}
            sessionsList={sessions.filter((x) => !x.isFixture || process.env.DATA_MODE === "fixtures").map((x) => ({ slug: x.slug, name: x.name }))}
          />
        </div>
      </Container>
    </section>
  );
}
