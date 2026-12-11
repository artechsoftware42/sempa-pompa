import { cookies } from "next/headers";
import { LANGUAGE_COOKIE, resolveSiteLocale } from "@/lib/site-language";
import { PRODUCTION_DEFAULTS, type ProductionContent } from "@/lib/content/digital-pages";
import { readDigitalPage } from "@/lib/server/digital-page-store";
import ProductionPage from "@/features/production/ProductionPage";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }) {
  const { lang } = await searchParams;
  const locale = resolveSiteLocale(lang, (await cookies()).get(LANGUAGE_COOKIE)?.value);
  let content = PRODUCTION_DEFAULTS[locale];
  try {
    const rows = await readDigitalPage("production", locale);
    content = { ...content, ...Object.fromEntries(rows.map(row => [row.section, row.content])) } as ProductionContent;
  } catch {
    console.error("Production content unavailable. Using defaults.");
  }
  return <ProductionPage key={locale} content={content} locale={locale} />;
}
