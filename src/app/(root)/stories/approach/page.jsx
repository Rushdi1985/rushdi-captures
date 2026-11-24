import PageHero from "@/components/Site/PageHero/PageHero";
import StoryList from "@/components/Stories2/StoryList";
import Button from "@/components/Site/Buttons/Button";
import { Section, Container } from "@/components/Site/Section/Section";
import { getSite, listStories } from "@/lib/server/content";
import { consultationHref } from "@/lib/booking";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const [{ text }, articles] = await Promise.all([getSite(), listStories("approach")]);
  return pageMetadata({
    title: text.stories.approachTitle || "Our Approach",
    description: text.stories.approachIntro || "How a photography session with Rushdi Ashique comes together — planning, preparation and what to expect.",
    path: "/stories/approach",
    image: articles[0]?.cover,
  });
}

export default async function ApproachPage() {
  const [site, articles] = await Promise.all([getSite(), listStories("approach")]);
  const t = site.text.stories;
  return (
    <>
      <PageHero
        eyebrow="Journal"
        title={t.approachTitle}
        intro={t.approachIntro}
        accent="var(--forest)"
        crumbs={[
          { name: "Home", href: "/" },
          { name: t.title || "Stories", href: "/stories" },
          { name: t.approachTitle, href: "/stories/approach" },
        ]}
      />
      <Section tight style={{ paddingTop: 0 }}>
        <Container>
          {articles.length ? (
            <StoryList stories={articles} accent="var(--forest)" />
          ) : (
            <p style={{ color: "var(--text-muted)" }}>Articles about how sessions work are coming soon.</p>
          )}
          <div style={{ marginTop: 89, display: "flex", gap: 13, flexWrap: "wrap" }}>
            <Button href={consultationHref(site.settings)} variant="accent" arrow>
              Schedule a free consultation
            </Button>
            <Button href="/sessions" variant="outline">
              See sessions
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
