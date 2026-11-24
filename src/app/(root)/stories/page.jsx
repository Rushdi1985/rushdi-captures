import PageHero from "@/components/Site/PageHero/PageHero";
import StoryList from "@/components/Stories2/StoryList";
import Button from "@/components/Site/Buttons/Button";
import { Section, Container } from "@/components/Site/Section/Section";
import { getSite, listStories } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const [{ text }, stories] = await Promise.all([getSite(), listStories("stories")]);
  return pageMetadata({
    title: text.stories.title || "Stories",
    description: text.stories.intro || "Photo stories by Rushdi Ashique — sessions, events and documentary work from Ottawa and beyond.",
    path: "/stories",
    image: stories[0]?.cover,
  });
}

export default async function StoriesPage() {
  const [site, stories, approach] = await Promise.all([getSite(), listStories("stories"), listStories("approach")]);
  const t = site.text.stories;
  return (
    <>
      <PageHero eyebrow="Journal" title={t.title} intro={t.intro} accent="var(--terracotta)">
        {approach.length > 0 && (
          <div style={{ marginTop: 34 }}>
            <Button href="/stories/approach" variant="outline" size="small" arrow>
              {t.approachTitle}
            </Button>
          </div>
        )}
      </PageHero>
      <Section tight style={{ paddingTop: 0 }}>
        <Container>
          {stories.length ? <StoryList stories={stories} /> : <p style={{ color: "var(--text-muted)" }}>New stories are on their way.</p>}
        </Container>
      </Section>
    </>
  );
}
