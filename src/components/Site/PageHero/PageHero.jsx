import Link from "next/link";
import { Container, Eyebrow } from "@/components/Site/Section/Section";
import JsonLd from "@/components/Site/JsonLd";
import { breadcrumbLd } from "@/lib/seo";
import styles from "./PageHero.module.css";

export default function PageHero({ eyebrow, title, intro, accent, dark, crumbs, meta, children }) {
  return (
    <header className={`${styles.hero} ${dark ? styles.dark : ""}`} style={accent ? { "--accent": accent } : undefined}>
      <Container>
        {crumbs?.length > 1 && (
          <>
            <JsonLd data={breadcrumbLd(crumbs)} />
            <nav aria-label="Breadcrumb">
              <ol className={styles.crumbs}>
                {crumbs.map((c, i) => (
                  <li key={c.href}>
                    {i < crumbs.length - 1 ? (
                      <>
                        <Link href={c.href}>{c.name}</Link> <span aria-hidden="true">/</span>
                      </>
                    ) : (
                      <span aria-current="page">{c.name}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </>
        )}
        <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        <h1 className={styles.title}>{title}</h1>
        {intro && <p className={styles.intro}>{intro}</p>}
        {meta?.length > 0 && (
          <p className={styles.meta}>
            {meta.filter(Boolean).map((m) => (
              <span key={m}>{m}</span>
            ))}
          </p>
        )}
        {children}
      </Container>
    </header>
  );
}
