import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {FOUNDRY_DEFAULTS,type FoundryContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {FoundryDataProvider} from "@/features/foundry/FoundryData";
import PageContent from "@/features/foundry/FoundryPage";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const {lang}=await searchParams;const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);let content=FOUNDRY_DEFAULTS[locale];try{const rows=await readDigitalPage("foundry",locale);if(rows.length===digitalConfig("foundry").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as FoundryContent;}catch{console.error("foundry content unavailable; using defaults.");}return <FoundryDataProvider value={content}><PageContent/></FoundryDataProvider>;}

