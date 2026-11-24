import PageHero from "@/components/Site/PageHero/PageHero";
import CategoryTiles from "@/components/Portfolio2/CategoryTiles";
import GalleryCards from "@/components/Gallery2/GalleryCards";
import { StrangersFeature } from "@/components/HomePage/Sections";
import { Section, Container, SectionHead } from "@/components/Site/Section/Section";
import { getPortfolio, getSite, getStrangers } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const [{ text }, { categories }] = await Promise.all([getSite(), getPortfolio()]);
  return pageMetadata({
    title: text.portfolio.title || "Portfolio",
    description:
      text.portfolio.intro ||
      `Photography portfolio of Rushdi Ashique, Ottawa: ${categories.map((c) => c.name).join(", ")}.`,
    path: "/portfolio",
    image: categories[0]?.cover,
  });
}

export default async function PortfolioPage() {
  const [site, { categories, uncategorised }, strangers] = await Promise.all([getSite(), getPortfolio(), getStrangers()]);
  const t = site.text.portfolio;
  const tiles = categories.filter((c) => !c.isProject && c.galleries.length);
  return (
    <>
      <PageHero eyebrow="Portfolio" title={t.title} intro={t.intro} accent="var(--terracotta)" />
      <Section tight style={{ paddingTop: 0 }} labelledBy="cats">
        <Container>
          <h2 id="cats" className="visually-hidden">
            Categories
          </h2>
          {tiles.length ? (
            <CategoryTiles categories={tiles} headingLevel="h3" />
          ) : (
            <p style={{ color: "var(--text-muted)" }}>New galleries are on their way.</p>
          )}
        </Container>
      </Section>
      <StrangersFeature
        data={strangers.photos.length ? { ...strangers, photos: strangers.photos.slice(0, 6) } : null}
        eyebrow={site.text.home.strangersEyebrow}
        cta={site.text.home.strangersCta}
      />
      {uncategorised.length > 0 && (
        <Section labelledBy="more-title">
          <Container>
            <SectionHead id="more-title" eyebrow="Also" title={t.moreTitle} />
            <GalleryCards galleries={uncategorised} headingLevel="h3" />
          </Container>
        </Section>
      )}
    </>
  );
}
