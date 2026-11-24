import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PageHero from "@/components/Site/PageHero/PageHero";
import PhotoGrid from "@/components/Gallery2/PhotoGrid";
import JsonLd from "@/components/Site/JsonLd";
import Button from "@/components/Site/Buttons/Button";
import { Section, Container } from "@/components/Site/Section/Section";
import { getGallery, getSite } from "@/lib/server/content";
import { accentVar } from "@/lib/accent";
import { pageMetadata, galleryLd } from "@/lib/seo";
import { plainText } from "@/lib/text";
import styles from "./gallery.module.css";

export async function generateMetadata({ params }) {
  const found = await getGallery(params.category, params.gallery);
  if (!found) return { title: "Not found", robots: { index: false } };
  const { gallery } = found;
  const site = await getSite();
  const cat = site.categories.find((c) => c.slug === gallery.category);
  return pageMetadata({
    title: `${gallery.title}${cat ? ` — ${cat.name}` : ""}`,
    description: plainText(gallery.description) || `${gallery.title}: a photo gallery by Rushdi Ashique, photographer in Ottawa.`,
    path: gallery.href,
    image: gallery.cover,
  });
}

export default async function GalleryPage({ params }) {
  const found = await getGallery(params.category, params.gallery);
  if (!found) notFound();
  const { gallery, next } = found;
  // One canonical address per gallery.
  if (gallery.href !== `/portfolio/${params.category}/${params.gallery}`) redirect(gallery.href);

  const site = await getSite();
  const cat = site.categories.find((c) => c.slug === gallery.category);
  const accent = accentVar(cat?.accent);
  const catName = cat?.name || site.text.portfolio.moreTitle;
  const multi = gallery.albums.length > 1;

  return (
    <>
      <JsonLd data={galleryLd(gallery)} />
      <PageHero
        eyebrow={catName}
        title={gallery.title}
        intro={gallery.description}
        accent={accent}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Portfolio", href: "/portfolio" },
          { name: catName, href: `/portfolio/${gallery.category}` },
          { name: gallery.title, href: gallery.href },
        ]}
        meta={[`${gallery.photoCount} photographs`, multi ? `${gallery.albums.length} sets` : null]}
      >
        {multi && (
          <nav aria-label="Sets in this gallery" className={styles.sets}>
            {gallery.albums.map((a) => (
              <a key={a.id} href={`#set-${a.id}`}>
                {a.title}
              </a>
            ))}
          </nav>
        )}
      </PageHero>
      <Section tight style={{ paddingTop: 0 }}>
        <Container>
          {gallery.albums.map((a) => (
            <section key={a.id} id={`set-${a.id}`} className={styles.set} aria-label={multi ? a.title : gallery.title}>
              {multi && (
                <div className={styles.setHead}>
                  <h2 className={styles.setTitle}>{a.title}</h2>
                  {a.description && <p className={styles.setDesc}>{a.description}</p>}
                </div>
              )}
              <PhotoGrid photos={a.photos} layout={gallery.layout} title={gallery.title} />
            </section>
          ))}
          <div className={styles.footer}>
            <Button href={`/contact?type=session`} variant="accent" arrow>
              Plan a session like this
            </Button>
            {next && (
              <Link href={next.href} className={styles.next}>
                <span>Next gallery</span>
                <strong>{next.title}</strong>
              </Link>
            )}
          </div>
        </Container>
      </Section>
    </>
  );
}
