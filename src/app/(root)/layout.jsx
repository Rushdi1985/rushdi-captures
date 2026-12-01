import Header from "@/components/Site/Header/Header";
import Footer from "@/components/Site/Footer/Footer";
import JsonLd from "@/components/Site/JsonLd";
import RevealObserver from "@/components/Site/Reveal/RevealObserver";
import { getSite, listStories } from "@/lib/server/content";
import { buildNav } from "@/lib/server/nav";
import { headers } from "next/headers";
import { personLd, websiteLd, isIndexableHost } from "@/lib/seo";

// Public pages read the database directly on every request so the owner's
// edits appear immediately (no stale Data Cache).
export const dynamic = "force-dynamic";

// Any host other than the production domain (Vercel previews, staging,
// localhost) is marked noindex.
export async function generateMetadata() {
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "";
  return isIndexableHost(host) ? {} : { robots: { index: false, follow: false } };
}

export default async function PublicLayout({ children }) {
  const [site, approach] = await Promise.all([getSite(), listStories("approach")]);
  const { nav, bookingHref } = buildNav(site, { approachSlugs: approach.map((a) => a.slug) });
  return (
    <>
      <JsonLd data={[personLd(site), websiteLd()]} />
      {process.env.REVIEW_DEMO === "1" && (
        <div className="review-bar" role="note">
          Review preview — sample content<span className="review-bar-long"> and example prices, for feedback only. Not the live website</span>.
        </div>
      )}
      <Header nav={nav} bookingHref={bookingHref} contact={site.settings} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer site={site} nav={nav} bookingHref={bookingHref} />
      <RevealObserver />
    </>
  );
}
