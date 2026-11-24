import Link from "next/link";
import Photo from "@/components/Site/Photo/Photo";
import Button from "@/components/Site/Buttons/Button";
import Reveal from "@/components/Site/Reveal/Reveal";
import { Container, Eyebrow } from "@/components/Site/Section/Section";
import { truncate, plainText } from "@/lib/text";
import { accentVar } from "@/lib/accent";
import { formatMoney } from "@/lib/estimate";
import styles from "./Feature.module.css";

const fmtDate = (d) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-CA", { year: "numeric", month: "long" });
  } catch {
    return "";
  }
};

export function StrangersFeature({ data, eyebrow, cta }) {
  if (!data?.photos?.length) return null;
  const { project, photos } = data;
  return (
    <section className={styles.strangers} aria-labelledby="strangers-title">
      <Container>
        <div className={styles.sGrid}>
          <Reveal>
            <Eyebrow color="var(--ochre)">{eyebrow}</Eyebrow>
            <h2 id="strangers-title" className={styles.sTitle}>
              {project.name}
              {project.subtitle && <em>{project.subtitle}</em>}
            </h2>
            {project.intro && <p className={styles.sText}>{truncate(plainText(project.intro), 260)}</p>}
            <div style={{ marginTop: 34 }}>
              <Button href="/strangers" variant="light" arrow>
                {cta}
              </Button>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className={styles.mosaic} role="list" aria-label="Portraits from the Strangers project">
              {[0, 1, 2].map((col) => (
                <div key={col} className={styles.mCol}>
                  {photos
                    .slice(0, 6)
                    .filter((_, i) => i % 3 === col)
                    .map((p) => (
                      <div key={p.id} className={styles.m} role="listitem">
                        <Photo photo={p} alt={p.alt || "Street portrait"} sizes="(max-width: 900px) 33vw, 20vw" ratio={3 / 4} width={600} />
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

export function FeaturedStory({ story, more = [], eyebrow }) {
  if (!story) return null;
  return (
    <section style={{ padding: "clamp(72px, 10vw, 144px) 0", background: "var(--paper-2)" }} aria-labelledby="story-title">
      <Container>
        <Reveal className={styles.story}>
          <Link href={story.href} className={styles.storyMedia} tabIndex={-1} aria-hidden="true">
            {story.cover && <Photo src={story.cover} alt="" sizes="(max-width: 900px) 100vw, 60vw" ratio={1.45} width={1400} />}
          </Link>
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 id="story-title" className={styles.storyTitle}>
              <Link href={story.href}>{story.title}</Link>
            </h2>
            <p className={styles.storyMeta}>{[story.location, fmtDate(story.date)].filter(Boolean).join(" · ")}</p>
            {story.excerpt && <p className={styles.storyExcerpt}>{truncate(plainText(story.excerpt), 240)}</p>}
            <div style={{ marginTop: 34, display: "flex", gap: 21, flexWrap: "wrap", alignItems: "center" }}>
              <Button href={story.href} arrow>
                Read the story
              </Button>
              <Button href="/stories" variant="text">
                All stories
              </Button>
            </div>
          </div>
        </Reveal>
        {more.length > 0 && (
          <ul className={styles.more}>
            {more.map((s) => (
              <li key={s.id}>
                <Link href={s.href} className={styles.moreCard}>
                  <div className={styles.moreThumb}>
                    {s.cover && <Photo src={s.cover} alt="" sizes="140px" ratio={1} width={280} />}
                  </div>
                  <div>
                    <p className={styles.moreTitle}>{s.title}</p>
                    <p className={styles.storyMeta}>{[s.location, fmtDate(s.date)].filter(Boolean).join(" · ")}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}

const SESSION_ACCENTS = ["terracotta", "forest", "plum", "rose", "ochre", "sky"];

export function priceText(session, quoteFallback = "Request a quote") {
  if (session.priceLabel) return session.priceLabel;
  if (session.estimator?.enabled && session.estimator?.basePrice != null && session.estimator.basePrice !== "") {
    return `From ${formatMoney(Number(session.estimator.basePrice), session.estimator.currency)}`;
  }
  return quoteFallback;
}

export function SessionCards({ sessions }) {
  if (!sessions?.length) return null;
  return (
    <ul className={styles.sessions}>
      {sessions.map((s, i) => (
        <li key={s.id} style={{ display: "flex" }}>
          <Link
            href={s.href}
            className={styles.session}
            style={{ "--accent": accentVar(SESSION_ACCENTS[i % SESSION_ACCENTS.length]), width: "100%" }}
          >
            {s.cover && (
              <div className={styles.sessionMedia}>
                <Photo src={s.cover} alt="" sizes="(max-width: 700px) 100vw, 33vw" ratio={1.618} width={800} />
              </div>
            )}
            <div className={styles.sessionBody}>
              <h3 className={styles.sessionName}>{s.name}</h3>
              {s.summary && <p className={styles.sessionSummary}>{truncate(plainText(s.summary), 150)}</p>}
              <div className={styles.sessionFoot}>
                <span className={styles.price}>{priceText(s)}</span>
                <span>{s.duration}</span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ApproachSteps({ steps }) {
  if (!steps?.length) return null;
  return (
    <ol className={styles.steps}>
      {steps.map((s, i) => (
        <li key={s.title + i} className={styles.step}>
          <span className={styles.stepNum} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className={styles.stepTitle}>{s.title}</h3>
          {s.text && <p className={styles.stepText}>{truncate(plainText(s.text), 180)}</p>}
          {s.href && (
            <Link href={s.href} className={styles.stepLink}>
              Read more
            </Link>
          )}
        </li>
      ))}
    </ol>
  );
}

export function ClosingCta({ title, text, button, href, photo, secondary }) {
  return (
    <section className={styles.cta} aria-labelledby="cta-title">
      {photo && (
        <div className={styles.ctaMedia} aria-hidden="true">
          <Photo src={photo} alt="" sizes="100vw" ratio={2} width={1600} />
        </div>
      )}
      <Container>
        <Reveal className={styles.ctaInner}>
          <h2 id="cta-title" className={styles.ctaTitle}>
            {title}
          </h2>
          {text && <p className={styles.ctaText}>{text}</p>}
          <div className={styles.ctaActions}>
            <Button href={href} variant="light" arrow>
              {button}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="outlineLight">
                {secondary.label}
              </Button>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
