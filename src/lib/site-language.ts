export const SITE_LOCALES = ["en", "tr", "es", "ru"] as const;
export type SiteLocale = typeof SITE_LOCALES[number];
export const LANGUAGE_COOKIE = "sempa_language";
export function resolveSiteLocale(query:unknown, saved:unknown):SiteLocale {
  const first=Array.isArray(query)?query[0]:query;
  if(typeof first==="string" && SITE_LOCALES.includes(first as SiteLocale))return first as SiteLocale;
  if(typeof saved==="string" && SITE_LOCALES.includes(saved as SiteLocale))return saved as SiteLocale;
  return "en";
}
