import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readCareer} from "@/lib/server/career-store";
import {CAREER_DEFAULTS,type CareerContent} from "@/lib/content/career";
import {CareerDataProvider} from "@/features/career/CareerData";
import CareerPage from "@/features/career/careerPage";


export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){
 const {lang}=await searchParams;const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=CAREER_DEFAULTS[locale];try{const records=await readCareer(locale);if(records.length===3)content=Object.fromEntries(records.map(row=>[row.section,row.content])) as CareerContent;}catch{console.error("Career content unavailable; using page defaults.");}
 return <CareerDataProvider value={content} locale={locale} siteKey={process.env.TURNSTILE_SITE_KEY??""}><CareerPage/></CareerDataProvider>;
}
