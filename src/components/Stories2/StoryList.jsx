import Link from "next/link";
import Photo from "@/components/Site/Photo/Photo";
import { truncate, plainText } from "@/lib/text";
import styles from "./StoryList.module.css";

export const fmtMonth = (d) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-CA", { year: "numeric", month: "long" });
  } catch {
    return "";
  }
};

export default function StoryList({ stories, accent }) {
  return (
    <ul className={styles.grid} style={accent ? { "--accent": accent } : undefined}>
      {stories.map((s, i) => (
        <li key={s.id} className={styles.item}>
          <Link href={s.href} className={styles.card}>
            <div className={styles.frame}>
              {s.cover && (
                <Photo src={s.cover} alt="" sizes={i === 0 ? "(max-width: 700px) 100vw, 60vw" : "(max-width: 700px) 100vw, 33vw"} ratio={i === 0 ? 1.5 : 4 / 3} width={i === 0 ? 1400 : 900} />
              )}
            </div>
            <div>
              <p className={styles.meta}>{[s.location, fmtMonth(s.date)].filter(Boolean).join(" · ")}</p>
              <h2 className={styles.title}>{s.title}</h2>
              {s.excerpt && <p className={styles.excerpt}>{truncate(plainText(s.excerpt), i === 0 ? 260 : 140)}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
