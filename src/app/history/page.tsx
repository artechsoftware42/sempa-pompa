import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {HISTORY_DEFAULTS,type HistoryContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {HistoryDataProvider} from "@/features/history/HistoryData";
export const dynamic="force-dynamic";
import HistoryPage from "@/features/history/HistoryPage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lang?:string|string[]; year?: string | string[] }>;
}) {
  const { year,lang } = await searchParams;
 const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=HISTORY_DEFAULTS[locale];try{const rows=await readDigitalPage("history",locale);if(rows.length===digitalConfig("history").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as HistoryContent;}catch{console.error("History content unavailable; using defaults.");}
  const value = typeof year === "string" && /^\d{4}$/.test(year) ? Number(year) : null;
  const initialYear = value !== null && value >= 1900 && value <= 2100 ? value : null;
  return <HistoryDataProvider value={content} locale={locale}><HistoryPage initialYear={initialYear} /></HistoryDataProvider>;
}
