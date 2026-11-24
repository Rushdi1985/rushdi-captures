import { headers } from "next/headers";
import { isIndexableHost, siteUrl } from "@/lib/seo";

// Only the production host may be crawled. Preview/staging/localhost hosts
// disallow everything so they can never compete with the live site.
export const dynamic = "force-dynamic";

export default function robots() {
  const host = headers().get("x-forwarded-host") || headers().get("host") || "";
  if (!isIndexableHost(host)) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/", "/login", "/forgot-password", "/reset-password"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
