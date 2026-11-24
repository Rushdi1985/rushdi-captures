import { notFound, redirect, permanentRedirect } from "next/navigation";
import PageHero from "@/components/Site/PageHero/PageHero";
import GalleryCards from "@/components/Gallery2/GalleryCards";
import Button from "@/components/Site/Buttons/Button";
import { Section, Container } from "@/components/Site/Section/Section";
import { getCategoryPage, getSite } from "@/lib/server/content";
import { normaliseCategorySlug } from "@/lib/categories";
import { accentVar } from "@/lib/accent";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const cat = await getCategoryPage(params.category);
  if (!cat) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: `${cat.name} Photography in Ottawa`,
    description: cat.intro || `${cat.name} photography by Rushdi Ashique, Ottawa photographer. ${cat.galleries.length} galleries.`,
    path: cat.href,
    image: cat.cover,
  });
}

export default async function CategoryPage({ params }) {
  if (params.category === "strangers") redirect("/strangers");
  const canonical = normaliseCategorySlug(params.category);
  if (canonical !== params.category && canonical !== "other") permanentRedirect(`/portfolio/${canonical}`);
  const [cat, site] = await Promise.all([getCategoryPage(params.category), getSite()]);
  if (!cat) notFound();
  const accent = accentVar(cat.accent);
  const others = site.menuCategories.filter((c) => c.slug !== cat.slug && c.slug !== "strangers");
  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title={cat.name}
        intro={cat.intro}
        accent={accent}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Portfolio", href: "/portfolio" },
          { name: cat.name, href: cat.href || `/portfolio/${cat.slug}` },
        ]}
        meta={[`${cat.galleries.length} ${cat.galleries.length === 1 ? "gallery" : "galleries"}`]}
      />
      <Section tight style={{ paddingTop: 0 }}>
        <Container>
          {cat.galleries.length ? (
            <GalleryCards galleries={cat.galleries} accent={accent} />
          ) : (
            <p style={{ color: "var(--text-muted)" }}>Galleries for this category are coming soon.</p>
          )}
          {others.length > 0 && (
            <nav aria-label="Other categories" style={{ marginTop: 89, display: "flex", gap: 13, flexWrap: "wrap" }}>
              {others.map((o) => (
                <Button key={o.slug} href={`/portfolio/${o.slug}`} variant="outline" size="small">
                  {o.name}
                </Button>
              ))}
            </nav>
          )}
        </Container>
      </Section>
    </>
  );
}
