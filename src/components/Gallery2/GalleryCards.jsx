import Link from "next/link";
import Photo from "@/components/Site/Photo/Photo";
import { truncate, plainText } from "@/lib/text";
import styles from "./GalleryCards.module.css";

export default function GalleryCards({ galleries, accent, headingLevel = "h2" }) {
  const H = headingLevel;
  return (
    <ul className={styles.grid} style={accent ? { "--accent": accent } : undefined}>
      {galleries.map((g) => (
        <li key={g.id}>
          <Link href={g.href} className={styles.card}>
            <div className={styles.frame}>
              <Photo src={g.cover} photo={g.coverPhoto} alt="" sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 33vw" ratio={4 / 5} width={900} />
            </div>
            <H className={styles.title}>{g.title}</H>
            <p className={styles.meta}>
              {g.photoCount} {g.photoCount === 1 ? "photograph" : "photographs"}
            </p>
            {g.description && <p className={styles.desc}>{truncate(plainText(g.description), 120)}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
