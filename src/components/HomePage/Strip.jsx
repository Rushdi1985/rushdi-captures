"use client";

import Link from "next/link";
import { useRef } from "react";
import Photo from "@/components/Site/Photo/Photo";
import styles from "./Strip.module.css";

export default function Strip({ title, galleries }) {
  const track = useRef(null);
  if (!galleries?.length) return null;
  const scroll = (dir) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className={styles.wrap} aria-labelledby="strip-title">
      <div className={styles.head} style={{ padding: "0 var(--gutter)", maxWidth: "var(--container)", margin: "0 auto 21px" }}>
        <h2 id="strip-title" className={styles.title}>
          {title}
        </h2>
        <div className={styles.controls}>
          <button type="button" className={styles.ctrl} onClick={() => scroll(-1)} aria-label="Scroll back">
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M15 8H2M7 3L2 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <button type="button" className={styles.ctrl} onClick={() => scroll(1)} aria-label="Scroll forward">
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </div>
      <ul className={styles.track} ref={track}>
        {galleries.map((g) => (
          <li key={g.id} className={styles.card}>
            <Link href={g.href}>
              <div className={styles.frame}>
                <Photo src={g.cover} photo={g.coverPhoto} alt={g.title} sizes="(max-width: 700px) 70vw, 380px" ratio={4 / 5} width={760} />
              </div>
              <div className={styles.meta}>
                <span className={styles.chip} style={{ "--chip": g.color }} aria-hidden="true" />
                <div>
                  <p className={styles.name}>{g.title}</p>
                  {g.categoryName && <p className={styles.cat}>{g.categoryName}</p>}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
