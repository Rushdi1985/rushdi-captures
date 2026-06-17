const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.rushdicaptures.com";

export default function sitemap() {
  const routes = ["", "/about", "/galleries", "/stories", "/contact"];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
