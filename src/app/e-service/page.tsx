import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {ESERVICE_DEFAULTS,type EServiceContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {EServiceDataProvider} from "@/features/digital-pages/DigitalData";
import PageContent from "@/features/e-service/e-servicePage";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const {lang}=await searchParams;const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);let content=ESERVICE_DEFAULTS[locale];try{const rows=await readDigitalPage("e-service",locale);if(rows.length===digitalConfig("e-service").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as EServiceContent;}catch{console.error("e-service content unavailable; using defaults.");}return <EServiceDataProvider value={content} locale={locale} siteKey={process.env.TURNSTILE_SITE_KEY??""}><PageContent/></EServiceDataProvider>;}
