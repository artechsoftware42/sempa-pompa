import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {FAQ_DEFAULTS,type FAQContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {FAQDataProvider} from "@/features/digital-pages/DigitalData";
import PageContent from "@/features/faq/FAQPage";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const {lang}=await searchParams;const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);let content=FAQ_DEFAULTS[locale];try{const rows=await readDigitalPage("faq",locale);if(rows.length===digitalConfig("faq").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as FAQContent;}catch{console.error("faq content unavailable; using defaults.");}return <FAQDataProvider value={content}><PageContent/></FAQDataProvider>;}
