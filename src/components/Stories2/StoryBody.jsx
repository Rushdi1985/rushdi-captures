import Photo from "@/components/Site/Photo/Photo";
import RichText, { Inline } from "./RichText";
import styles from "./StoryBody.module.css";

const sizeCls = (size) => (size === "full" ? styles.full : size === "wide" ? styles.wide : styles.content);
const sizesAttr = (size) => (size === "full" ? "100vw" : size === "wide" ? "(max-width: 1300px) 100vw, 1240px" : "(max-width: 940px) 100vw, 900px");

export default function StoryBody({ blocks, title }) {
  let firstText = true;
  return (
    <div className={styles.body}>
      {blocks.map((b, i) => {
        const key = `${b.type}-${i}`;
        if (b.type === "heading") {
          return (
            <h2 key={key} className={`${styles.block} ${styles.heading}`}>
              {b.text}
            </h2>
          );
        }
        if (b.type === "text") {
          const lead = firstText;
          firstText = false;
          return (
            <div key={key} className={`${styles.block} ${styles.text} ${lead ? styles.lead : ""}`}>
              <RichText text={b.text} />
            </div>
          );
        }
        if (b.type === "quote") {
          return (
            <blockquote key={key} className={`${styles.block} ${styles.quote}`}>
              <p>
                <Inline text={b.text} />
              </p>
              {b.attribution && <cite>— {b.attribution}</cite>}
            </blockquote>
          );
        }
        if (b.type === "photo" && b.url) {
          return (
            <figure key={key} className={`${styles.block} ${styles.figure} ${sizeCls(b.size)}`}>
              <Photo src={b.url} alt={b.alt || b.caption || title} sizes={sizesAttr(b.size)} width={b.size === "full" ? 2048 : 1600} />
              {b.caption && <figcaption className={styles.figcaption}>{b.caption}</figcaption>}
            </figure>
          );
        }
        if (b.type === "photos" && b.urls?.length) {
          const cols = Math.min(3, b.urls.length);
          return (
            <figure key={key} className={`${styles.block} ${styles.figure} ${sizeCls(b.size === "content" ? "content" : "wide")}`}>
              <div className={styles.pair} style={{ "--cols": cols }}>
                {b.urls.map((u, j) => (
                  <Photo key={u + j} src={u} alt={b.alt || title} sizes={`(max-width: 600px) 100vw, ${Math.round(100 / cols)}vw`} width={1000} ratio={4 / 5} />
                ))}
              </div>
              {b.caption && <figcaption className={styles.figcaption}>{b.caption}</figcaption>}
            </figure>
          );
        }
        return null;
      })}
    </div>
  );
}
