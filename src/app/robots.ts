import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isIndexHost, seoOrigin } from "@/lib/server/seo-site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host");
  if (!isIndexHost(host)) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin", "/api/newsletter"] },
    sitemap: seoOrigin() + "/sitemap.xml",
  };
}
