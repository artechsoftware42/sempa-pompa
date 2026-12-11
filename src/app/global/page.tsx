import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {GLOBAL_DEFAULTS,type GlobalContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {GlobalDataProvider} from "@/features/global/GlobalData";
import GlobalPage from "@/features/global/GlobalPage";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);let content=GLOBAL_DEFAULTS[locale];
try{const rows=await readDigitalPage("global",locale);if(rows.length===digitalConfig("global").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as GlobalContent;}catch{console.error("Global content unavailable; using defaults.");}
return <GlobalDataProvider value={content} locale={locale} siteKey={process.env.TURNSTILE_SITE_KEY??""}><GlobalPage/></GlobalDataProvider>;}
