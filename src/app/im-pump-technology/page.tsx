import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {IM_PUMP_DEFAULTS,type ImPumpContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {ImPumpDataProvider} from "@/features/im-pump/ImPumpData";
import ImPumpPage from "@/features/im-pump/ImPumpPage";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){
 const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=IM_PUMP_DEFAULTS[locale];try{const rows=await readDigitalPage("im-pump-technology",locale);if(rows.length===digitalConfig("im-pump-technology").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as ImPumpContent;}catch{console.error("I’m Pump content unavailable; using defaults.");}
 return <ImPumpDataProvider value={content}><ImPumpPage/></ImPumpDataProvider>;
}
