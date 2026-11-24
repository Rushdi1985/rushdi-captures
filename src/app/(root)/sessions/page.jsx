import PageHero from "@/components/Site/PageHero/PageHero";
import { SessionCards, ClosingCta } from "@/components/HomePage/Sections";
import { Section, Container } from "@/components/Site/Section/Section";
import { getSite, listSessions } from "@/lib/server/content";
import { consultationHref } from "@/lib/booking";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const [{ text }, sessions] = await Promise.all([getSite(), listSessions()]);
  return pageMetadata({
    title: text.sessions.title || "Sessions",
    description: text.sessions.intro || `Photography sessions in Ottawa with Rushdi Ashique: ${sessions.map((s) => s.name).join(", ")}.`,
    path: "/sessions",
    image: sessions[0]?.cover,
  });
}

export default async function SessionsPage() {
  const [site, sessions] = await Promise.all([getSite(), listSessions()]);
  const t = site.text.sessions;
  const home = site.text.home;
  return (
    <>
      <PageHero eyebrow="Book" title={t.title} intro={t.intro} accent="var(--forest)" />
      <Section tight style={{ paddingTop: 0 }}>
        <Container>
          {sessions.length ? (
            <SessionCards sessions={sessions} />
          ) : (
            <p style={{ color: "var(--text-muted)", maxWidth: "52ch" }}>{t.quoteText}</p>
          )}
        </Container>
      </Section>
      <ClosingCta
        title={home.ctaTitle}
        text={home.ctaText}
        button={home.ctaButton}
        href={consultationHref(site.settings)}
        secondary={{ label: "Send a message", href: "/contact?type=session" }}
      />
    </>
  );
}
