import Hero from "@/components/HomePage/Hero";
import Strip from "@/components/HomePage/Strip";
import CategoryTiles from "@/components/Portfolio2/CategoryTiles";
import { StrangersFeature, FeaturedStory, SessionCards, ApproachSteps, ClosingCta } from "@/components/HomePage/Sections";
import { Section, Container, SectionHead } from "@/components/Site/Section/Section";
import Button from "@/components/Site/Buttons/Button";
import Reveal from "@/components/Site/Reveal/Reveal";
import { getHomepage } from "@/lib/server/content";
import { globalBookingHref, consultationHref } from "@/lib/booking";
import { accentVar } from "@/lib/accent";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { hero, site } = await getHomepage();
  return pageMetadata({
    title: site.settings.seoTitle || "Rushdi Ashique — Photographer in Ottawa",
    absoluteTitle: true,
    description:
      site.settings.seoDesc ||
      `${hero.tagline} Portraits, families, maternity, events and documentary photography in Ottawa, Ontario.`,
    path: "/",
    image: hero.photo,
  });
}

export default async function HomePage() {
  const home = await getHomepage();
  const { site } = home;
  const t = site.text.home;
  const catByslug = Object.fromEntries(site.categories.map((c) => [c.slug, c]));
  const strip = home.strip.map((g) => ({
    ...g,
    color: accentVar(catByslug[g.category]?.accent),
    categoryName: catByslug[g.category]?.name || "",
  }));
  const steps = home.approach.length
    ? home.approach.map((a) => ({ title: a.title, text: a.excerpt, href: a.href }))
    : home.about.process.map((p) => ({ title: p.title, text: p.text }));

  return (
    <>
      <Hero hero={home.hero} text={t} bookingHref={globalBookingHref(site.settings)} />

      <Strip title={t.stripTitle} galleries={strip} />

      {home.selected.length > 0 && (
        <Section labelledBy="portfolio-title" style={{ paddingTop: "clamp(34px, 5vw, 55px)" }}>
          <Container>
            <Reveal>
              <SectionHead
                id="portfolio-title"
                eyebrow={t.portfolioEyebrow}
                title={t.portfolioTitle}
                intro={t.portfolioIntro}
                action={
                  <Button href="/portfolio" variant="outline" arrow>
                    Full portfolio
                  </Button>
                }
              />
            </Reveal>
            <CategoryTiles categories={home.selected} />
          </Container>
        </Section>
      )}

      <StrangersFeature data={home.strangers} eyebrow={t.strangersEyebrow} cta={t.strangersCta} />

      <FeaturedStory story={home.featuredStory} more={home.moreStories} eyebrow={t.storyEyebrow} />

      {home.sessions.length > 0 && (
        <Section labelledBy="sessions-title">
          <Container>
            <Reveal>
              <SectionHead
                id="sessions-title"
                eyebrow={t.sessionsEyebrow}
                title={t.sessionsTitle}
                intro={t.sessionsIntro}
                accent="var(--forest)"
                action={
                  <Button href="/sessions" variant="outline" arrow>
                    All sessions
                  </Button>
                }
              />
            </Reveal>
            <SessionCards sessions={home.sessions} />
          </Container>
        </Section>
      )}

      {steps.length > 0 && (
        <Section tone="ink" labelledBy="approach-title">
          <Container>
            <Reveal>
              <SectionHead
                id="approach-title"
                eyebrow={t.approachEyebrow}
                title={t.approachTitle}
                accent="var(--ochre)"
                action={
                  home.approach.length ? (
                    <Button href="/stories/approach" variant="outlineLight" arrow>
                      Our approach
                    </Button>
                  ) : null
                }
              />
            </Reveal>
            <ApproachSteps steps={steps.slice(0, 4)} />
          </Container>
        </Section>
      )}

      <ClosingCta
        title={t.ctaTitle}
        text={t.ctaText}
        button={t.ctaButton}
        href={consultationHref(site.settings)}
        photo={home.strip[1]?.cover}
        secondary={{ label: "Send a message", href: "/contact" }}
      />
    </>
  );
}
