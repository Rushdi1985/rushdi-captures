import Link from "next/link";
import "./globals.css";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "55px 21px",
        background: "var(--night)",
        color: "var(--on-dark)",
        textAlign: "center",
      }}
    >
      <div>
        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--ochre)" }}>Error 404</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 300, fontSize: "clamp(48px, 8vw, 110px)", lineHeight: 1, marginTop: 21 }}>
          This frame is empty.
        </h1>
        <p style={{ marginTop: 21, color: "var(--on-dark-soft)" }}>The page you were looking for has moved or no longer exists.</p>
        <nav style={{ marginTop: 34, display: "flex", gap: 21, justifyContent: "center", flexWrap: "wrap", fontWeight: 600 }} aria-label="Suggested pages">
          <Link href="/" style={{ borderBottom: "1px solid currentColor" }}>Home</Link>
          <Link href="/portfolio" style={{ borderBottom: "1px solid currentColor" }}>Portfolio</Link>
          <Link href="/stories" style={{ borderBottom: "1px solid currentColor" }}>Stories</Link>
          <Link href="/contact" style={{ borderBottom: "1px solid currentColor" }}>Contact</Link>
        </nav>
      </div>
    </main>
  );
}
