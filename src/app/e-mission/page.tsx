import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {EMISSION_DEFAULTS,type EmissionContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {EmissionDataProvider} from "@/features/digital-pages/DigitalData";
import PageContent from "@/features/e-mission/EmissionPage";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const {lang}=await searchParams;const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);let content=EMISSION_DEFAULTS[locale];try{const rows=await readDigitalPage("e-mission",locale);if(rows.length===digitalConfig("e-mission").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as EmissionContent;}catch{console.error("e-mission content unavailable; using defaults.");}return <EmissionDataProvider value={content}><PageContent/></EmissionDataProvider>;}
