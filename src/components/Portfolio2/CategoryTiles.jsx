import Link from "next/link";
import Photo from "@/components/Site/Photo/Photo";
import { Arrow } from "@/components/Site/Buttons/Button";
import { accentVar } from "@/lib/accent";
import styles from "./CategoryTiles.module.css";

/** Editorial grid of portfolio categories; the first tile is the hero tile. */
export default function CategoryTiles({ categories, headingLevel = "h3" }) {
  if (!categories?.length) return null;
  const H = headingLevel;
  const countCls = categories.length === 1 ? styles.count1 : categories.length === 2 ? styles.count2 : "";
  // After the hero tile and its two companions, the remaining tiles fill
  // complete rows (1 → full width, 2 → halves, 3+ → thirds/halves).
  const restCls = (i) => {
    if (categories.length < 3 || i < 3) return "";
    const rest = categories.length - 3;
    if (rest === 1) return styles.span12;
    if (rest % 3 === 0) return styles.span4;
    const posInRest = i - 3;
    const fullThirds = Math.floor(rest / 3) * 3;
    if (posInRest < fullThirds && rest % 3 !== 1) return styles.span4;
    return styles.span6;
  };
  return (
    <ul className={`${styles.grid} ${countCls}`}>
      {categories.map((c, i) => (
        <li key={c.slug} className={`${styles.tile} ${restCls(i)}`} style={{ "--accent": accentVar(c.accent) }}>
          <Link href={c.href} style={{ display: "block", position: "absolute", inset: 0 }} aria-label={`${c.name} — view galleries`}>
            <span className={styles.media}>
              {c.cover && (
                <Photo
                  src={c.cover}
                  alt=""
                  sizes={i === 0 ? "(max-width: 960px) 100vw, 58vw" : "(max-width: 560px) 100vw, (max-width: 960px) 50vw, 42vw"}
                  ratio={i === 0 ? 4 / 5 : 1.4}
                  width={i === 0 ? 1400 : 1000}
                />
              )}
            </span>
            <span className={styles.body}>
              <span>
                <span className={styles.band} aria-hidden="true" />
                <H className={styles.name}>{c.name}</H>
                <span className={styles.sub} style={{ display: "block" }}>
                  {c.subtitle || `${c.galleries?.length || 0} ${c.galleries?.length === 1 ? "gallery" : "galleries"}`}
                </span>
              </span>
              <span className={styles.go} aria-hidden="true">
                <Arrow size={16} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
