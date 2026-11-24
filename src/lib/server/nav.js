import { accentVar } from "@/lib/accent";
import { globalBookingHref } from "@/lib/booking";

/** Build the main navigation from the owner's categories (server side). */
export function buildNav(site, { hasApproach = true } = {}) {
  const cats = site.menuCategories.filter((c) => c.slug !== "strangers");
  const strangers = site.menuCategories.find((c) => c.slug === "strangers");
  const portfolioChildren = [
    ...cats.map((c) => ({ label: c.name, href: `/portfolio/${c.slug}`, color: accentVar(c.accent) })),
    ...(strangers
      ? [
          { divider: true },
          { label: strangers.name, sub: strangers.subtitle || "Ongoing project", href: "/strangers", color: "var(--ochre)" },
        ]
      : []),
    { divider: true },
    { label: "All portfolio", href: "/portfolio", color: "var(--ink)" },
  ];
  const storiesChildren = [
    { label: site.text.stories.title || "Stories", sub: "Sessions & documentary work", href: "/stories", color: "var(--terracotta)" },
    ...(hasApproach
      ? [{ label: site.text.stories.approachTitle || "Our Approach", sub: "How sessions work", href: "/stories/approach", color: "var(--forest)" }]
      : []),
  ];
  return {
    nav: [
      { label: "Home", href: "/" },
      { label: "Portfolio", href: "/portfolio", match: ["/portfolio", "/strangers"], children: portfolioChildren },
      { label: "Stories", href: "/stories", match: ["/stories"], children: storiesChildren },
      { label: "Sessions", href: "/sessions", match: ["/sessions"] },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    bookingHref: globalBookingHref(site.settings),
  };
}
