import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {QUALITY_DEFAULTS,type QualityContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {QualityDataProvider} from "@/features/quality/QualityData";
import QualityPage from "@/features/quality/qualityPage";

export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){
 const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=QUALITY_DEFAULTS[locale];try{const rows=await readDigitalPage("quality",locale);if(rows.length===digitalConfig("quality").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as QualityContent;}catch{console.error("Quality content unavailable; using defaults.");}
 return <QualityDataProvider key={locale} value={content}><QualityPage/></QualityDataProvider>;
}
