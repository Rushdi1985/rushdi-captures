import { accentVar } from "@/lib/accent";
import { globalBookingHref } from "@/lib/booking";

/**
 * Main navigation, built on the server from the owner's categories.
 *   Home | Portfolio ▾ | Our Approach | Sessions | About | Contact
 * Portfolio menu: Stories, All Portfolios, then the categories in their saved order.
 * `approachSlugs` are Our Approach articles (/stories/<slug>), so they highlight
 * "Our Approach" rather than "Portfolio".
 */
export function buildNav(site, { approachSlugs = [] } = {}) {
  const cats = site.menuCategories.filter((c) => c.slug !== "strangers");
  const strangers = site.menuCategories.find((c) => c.slug === "strangers");
  const approachPaths = ["/stories/approach", ...approachSlugs.map((s) => `/stories/${s}`)];
  const portfolioChildren = [
    { label: site.text.stories.title || "Stories", sub: "Sessions & documentary work", href: "/stories", color: "var(--terracotta)" },
    { label: "All Portfolios", href: "/portfolio", color: "var(--amber)" },
    { divider: true },
    ...cats.map((c) => ({ label: c.name, href: `/portfolio/${c.slug}`, color: accentVar(c.accent), category: true })),
    ...(strangers
      ? [{ label: strangers.name, sub: strangers.subtitle || "Ongoing project", href: "/strangers", color: "var(--ochre)", category: true }]
      : []),
  ];
  return {
    nav: [
      { label: "Home", href: "/" },
      {
        label: "Portfolio",
        href: "/portfolio",
        match: ["/portfolio", "/strangers", "/stories"],
        exclude: approachPaths,
        children: portfolioChildren,
      },
      { label: site.text.stories.approachTitle || "Our Approach", href: "/stories/approach", match: approachPaths },
      { label: "Sessions", href: "/sessions", match: ["/sessions"] },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    bookingHref: globalBookingHref(site.settings),
  };
}
