import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {GREEN_PUMP_DEFAULTS,type GreenPumpContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {GreenPumpDataProvider} from "@/features/green-pump/GreenPumpData";
import GreenPumpPage from "@/features/green-pump/GreenPumpPage";


export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){
 const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=GREEN_PUMP_DEFAULTS[locale];try{const rows=await readDigitalPage("green-pump",locale);if(rows.length===digitalConfig("green-pump").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as GreenPumpContent;}catch{console.error("Green Pump content unavailable; using defaults.");}
 return <GreenPumpDataProvider value={content}><GreenPumpPage/></GreenPumpDataProvider>;
}
