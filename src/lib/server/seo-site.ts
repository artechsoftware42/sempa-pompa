import "server-only";

export function seoOrigin() {
  try {
    const url = new URL(process.env.SEO_SITE_URL ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url.origin : undefined;
  } catch { return undefined; }
}

export function isIndexHost(host: string | null) {
  const origin = seoOrigin();
  return process.env.NODE_ENV === "production" && !!origin && host?.toLowerCase() === new URL(origin).host;
}

