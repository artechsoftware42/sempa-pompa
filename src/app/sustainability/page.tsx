import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {SUSTAINABILITY_DEFAULTS,type SustainabilityContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {SustainabilityDataProvider} from "@/features/sustainability/SustainabilityData";
import SustainabilityPage from "@/features/sustainability/SustainabilityPage";

export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){
 const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=SUSTAINABILITY_DEFAULTS[locale];try{const rows=await readDigitalPage("sustainability",locale);if(rows.length===digitalConfig("sustainability").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as SustainabilityContent;}catch{console.error("Sustainability content unavailable; using defaults.");}
 return <SustainabilityDataProvider key={locale} value={content}><SustainabilityPage/></SustainabilityDataProvider>;
}
