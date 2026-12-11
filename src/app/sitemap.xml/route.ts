import { sitemapEntries } from "@/lib/server/seo";
import { isIndexHost, seoOrigin } from "@/lib/server/seo-site";

export const dynamic = "force-dynamic";

const xml = (value: string) => value.replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
})[char]!);

export async function GET(request: Request) {
  const origin = seoOrigin();
  const headers = { "Cache-Control": "no-store" };
  if (!origin || !isIndexHost(request.headers.get("host"))) {
    return new Response(null, { status: 404, headers });
  }
  try {
    const entries = await sitemapEntries(origin);
    if (!entries.length || entries.length > 50000) throw Error("Invalid sitemap size");
    const rows = entries.map(({ url, languages }) => "<url><loc>" + xml(url) + "</loc>" +
      Object.entries(languages).map(([lang, href]) => '<xhtml:link rel="alternate" hreflang="' +
        xml(lang) + '" href="' + xml(href) + '" />').join("") + "</url>");
    const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
      rows.join("\n") + "\n</urlset>";
    return new Response(body, { headers: { ...headers, "Content-Type": "application/xml; charset=utf-8" } });
  } catch (error) {
    console.error("SEMPA sitemap unavailable", error);
    return new Response("Sitemap temporarily unavailable", { status: 503, headers: { ...headers, "Retry-After": "60" } });
  }
}
