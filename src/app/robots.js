const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.rushdicaptures.com";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api", "/login"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
