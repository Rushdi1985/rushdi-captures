import { getSitemapEntries } from "@/lib/server/content";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const now = new Date();
  const pages = ["/", "/portfolio", "/strangers", "/stories", "/stories/approach", "/sessions", "/about", "/contact"].map((p) => ({
    url: absoluteUrl(p),
    lastModified: now,
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : 0.8,
  }));
  try {
    const e = await getSitemapEntries();
    const dated = (list, priority) =>
      list.map((x) => ({ url: absoluteUrl(x.href), lastModified: x.updatedAt ? new Date(x.updatedAt) : now, priority }));
    return [
      ...pages,
      ...e.categories.map((href) => ({ url: absoluteUrl(href), lastModified: now, priority: 0.8 })),
      ...dated(e.galleries, 0.7),
      ...dated(e.stories, 0.7),
      ...e.sessions.map((href) => ({ url: absoluteUrl(href), lastModified: now, priority: 0.7 })),
    ];
  } catch {
    return pages;
  }
}
