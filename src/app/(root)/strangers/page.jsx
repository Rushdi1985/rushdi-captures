import PageHero from "@/components/Site/PageHero/PageHero";
import PhotoGrid from "@/components/Gallery2/PhotoGrid";
import JsonLd from "@/components/Site/JsonLd";
import { Container } from "@/components/Site/Section/Section";
import { getStrangers } from "@/lib/server/content";
import { pageMetadata, galleryLd } from "@/lib/seo";
import styles from "./strangers.module.css";

export async function generateMetadata() {
  const { project, photos } = await getStrangers();
  return pageMetadata({
    title: `${project.name}${project.subtitle ? ` — ${project.subtitle}` : ""}`,
    description: project.intro || "Strangers: an ongoing series of street portraits by Ottawa photographer Rushdi Ashique.",
    path: "/strangers",
    image: photos[0]?.url,
  });
}

export default async function StrangersPage() {
  const { project, galleries, photos } = await getStrangers();
  return (
    <div className={styles.page}>
      <JsonLd
        data={
          photos.length
            ? galleryLd({ title: project.name, description: project.intro, href: "/strangers", albums: [{ photos }] })
            : null
        }
      />
      <PageHero
        dark
        eyebrow={project.subtitle || "Street Portraits"}
        title={project.name}
        intro={project.intro}
        accent="var(--ochre)"
        meta={[photos.length ? `${photos.length} portraits` : null, "Ongoing project"]}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Portfolio", href: "/portfolio" },
          { name: project.name, href: "/strangers" },
        ]}
      />
      <Container className={styles.body}>
        {photos.length ? (
          galleries.length > 1 ? (
            galleries.map((g) => (
              <section key={g.id} className={styles.chapter} aria-label={g.title}>
                <h2 className={styles.chapterTitle}>{g.title}</h2>
                {g.description && <p className={styles.chapterText}>{g.description}</p>}
                <PhotoGrid photos={g.albums.flatMap((a) => a.photos)} layout="portrait" dark title={project.name} />
              </section>
            ))
          ) : (
            <PhotoGrid photos={photos} layout="portrait" dark title={project.name} />
          )
        ) : (
          <p className={styles.empty}>The first portraits from this project will appear here soon.</p>
        )}
      </Container>
    </div>
  );
}
