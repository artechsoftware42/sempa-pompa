import "server-only";
import { d1 } from "./about-store";
import { LOCALES, PRODUCTION_SECTIONS } from "@/lib/content/about-us";
import { PRODUCTION_DEFAULTS } from "@/lib/content/digital-pages";
import { extractMedia, withoutMedia } from "@/lib/content/shared-media";

let ready: Promise<unknown> | undefined;

export async function ensureProduction() {
  if (!ready) ready = (async () => {
    await d1({ batch: [
      { sql: "CREATE TABLE IF NOT EXISTS production_content (section TEXT NOT NULL, locale TEXT NOT NULL CHECK(locale IN ('en','tr','es','ru')), content TEXT NOT NULL CHECK(json_valid(content)), PRIMARY KEY(section,locale))" },
      { sql: "CREATE TABLE IF NOT EXISTS production_media (section TEXT PRIMARY KEY, content TEXT NOT NULL CHECK(json_valid(content)))" },
    ] });
    await d1({ batch: PRODUCTION_SECTIONS.flatMap(({ key }) => [
      { sql: "INSERT OR IGNORE INTO production_media(section,content) VALUES(?,?)", params: [key, JSON.stringify(extractMedia(PRODUCTION_DEFAULTS.en[key]))] },
      ...LOCALES.map(locale => ({
        sql: "INSERT OR IGNORE INTO production_content(section,locale,content) VALUES(?,?,?)",
        params: [key, locale, JSON.stringify(withoutMedia(PRODUCTION_DEFAULTS[locale][key]))],
      })),
    ]) });
  })().catch(error => {
    ready = undefined;
    throw error;
  });
  await ready;
}
