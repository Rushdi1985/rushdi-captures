import Link from "next/link";
import Button from "@/components/Site/Buttons/Button";
import { Container } from "@/components/Site/Section/Section";
import styles from "./Footer.module.css";

export default function Footer({ site, nav, bookingHref }) {
  const s = site.settings;
  // Footer "Portfolio" column: the categories plus the overview page (Stories sits under Explore).
  const portfolio = nav.find((n) => n.label === "Portfolio")?.children?.filter((c) => c.category || c.href === "/portfolio") || [];
  const social = [
    s.instagram && { label: "Instagram", href: s.instagram },
    s.facebook && { label: "Facebook", href: s.facebook },
    s.linkedin && { label: "LinkedIn", href: s.linkedin },
  ].filter(Boolean);
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.top}>
          <div className={styles.brandCol}>
            <p className={styles.brandName}>Rushdi Ashique</p>
            <p className={styles.tagline}>{site.text.footer.tagline}</p>
            <div style={{ marginTop: 34 }}>
              <Button href={bookingHref} variant="light" arrow>
                Book a session
              </Button>
            </div>
          </div>
          <div>
            <p className={styles.heading}>Portfolio</p>
            <ul className={styles.links}>
              {portfolio.map((c) => (
                <li key={c.href}>
                  <Link href={c.href}>{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={styles.heading}>Explore</p>
            <ul className={styles.links}>
              <li><Link href="/stories">Stories</Link></li>
              <li><Link href="/stories/approach">Our Approach</Link></li>
              <li><Link href="/sessions">Sessions</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <p className={styles.heading}>Get in touch</p>
            <ul className={styles.links}>
              {s.location && <li>{s.location}</li>}
              {s.email && (
                <li>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              )}
              {s.phone && (
                <li>
                  <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>
                </li>
              )}
              {social.map((x) => (
                <li key={x.label}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={styles.bottom}>
          <div className={styles.legal}>
            <span>© {year} Rushdi Ashique. All photographs are protected by copyright.</span>
            <span className={styles.credit}>
              Crafted with care by{" "}
              <a href="https://www.canopus-lab.com/" target="_blank" rel="noopener noreferrer">
                Canopus-Lab, LLC
              </a>
            </span>
          </div>
          <span>Ottawa, Ontario, Canada</span>
        </div>
      </Container>
    </footer>
  );
}
