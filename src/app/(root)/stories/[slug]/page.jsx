import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import AuthUser from "@/libs/authUser";
import Photo from "@/components/Site/Photo/Photo";
import StoryBody from "@/components/Stories2/StoryBody";
import { fmtMonth } from "@/components/Stories2/StoryList";
import JsonLd from "@/components/Site/JsonLd";
import Button from "@/components/Site/Buttons/Button";
import { Container, Eyebrow } from "@/components/Site/Section/Section";
import { getStory, getSite, listStories, getSession } from "@/lib/server/content";
import { isFixtureMode } from "@/lib/server/auth";
import { pageMetadata, articleLd, breadcrumbLd } from "@/lib/seo";
import { plainText, readingMinutes } from "@/lib/text";
import styles from "./story.module.css";

async function canPreview(searchParams) {
  if (searchParams?.preview !== "1") return false;
  if (isFixtureMode()) return true;
  const auth = await AuthUser({ cookies: cookies() });
  return !!auth?.payload?.email;
}

export async function generateMetadata({ params, searchParams }) {
  const preview = await canPreview(searchParams);
  const story = await getStory(params.slug, { preview });
  if (!story) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: story.title,
    description: story.dek || plainText(story.excerpt),
    path: story.href,
    image: story.cover,
    type: "article",
    noindex: story.status === "draft",
  });
}

export default async function StoryPage({ params, searchParams }) {
  const preview = await canPreview(searchParams);
  const story = await getStory(params.slug, { preview });
  if (!story) notFound();
  if (!preview && story.slug !== params.slug) redirect(story.href);

  const isApproach = story.section === "approach";
  const [site, siblings, session] = await Promise.all([
    getSite(),
    listStories(story.section),
    story.relatedSession ? getSession(story.relatedSession) : null,
  ]);
  const others = siblings.filter((s) => s.id !== story.id).slice(0, 2);
  const minutes = readingMinutes(story.blocks.filter((b) => b.type === "text").map((b) => b.text));
  const sectionName = isApproach ? site.text.stories.approachTitle : site.text.stories.title;
  const sectionHref = isApproach ? "/stories/approach" : "/stories";
  const accent = isApproach ? "var(--forest)" : "var(--terracotta)";

  return (
    <article className={styles.article} style={{ "--accent": accent }}>
      <JsonLd
        data={[
          story.status === "draft" ? null : articleLd(story),
          breadcrumbLd([
            { name: "Home", href: "/" },
            { name: sectionName, href: sectionHref },
            { name: story.title, href: story.href },
          ]),
        ]}
      />
      {story.status === "draft" && (
        <p className={styles.draft} role="status">
          Draft preview — only you can see this page until the story is published.
        </p>
      )}
      <header className={styles.head}>
        <Container className={styles.headInner}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href={sectionHref}>{sectionName}</Link>
          </nav>
          <Eyebrow color={accent}>{[story.location, fmtMonth(story.date)].filter(Boolean).join(" · ")}</Eyebrow>
          <h1 className={styles.title}>{story.title}</h1>
          {story.dek && <p className={styles.dek}>{story.dek}</p>}
          <p className={styles.meta}>
            By Rushdi Ashique · {minutes} min read
          </p>
        </Container>
      </header>
      {story.cover && (
        <figure className={styles.cover}>
          <Photo src={story.cover} alt={story.title} sizes="100vw" priority width={2048} ratio={16 / 9} />
        </figure>
      )}
      <Container className={styles.body}>
        <StoryBody blocks={story.blocks} title={story.title} />

        <aside className={styles.after}>
          <div className={styles.afterCta}>
            <p className={styles.afterTitle}>{session ? `Interested in a ${session.name.toLowerCase()}?` : "Have a moment worth keeping?"}</p>
            <div className={styles.afterActions}>
              {session ? (
                <Button href={session.href} variant="accent" arrow>
                  See the session
                </Button>
              ) : (
                <Button href="/sessions" variant="accent" arrow>
                  Explore sessions
                </Button>
              )}
              <Button href="/contact" variant="outline">
                Get in touch
              </Button>
            </div>
          </div>
          {others.length > 0 && (
            <div>
              <p className={styles.moreLabel}>More from {sectionName}</p>
              <ul className={styles.moreList}>
                {others.map((o) => (
                  <li key={o.id}>
                    <Link href={o.href} className={styles.moreItem}>
                      <span className={styles.moreThumb}>{o.cover && <Photo src={o.cover} alt="" sizes="120px" ratio={1} width={240} />}</span>
                      <span className={styles.moreTitle}>{o.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>
    </article>
  );
}
