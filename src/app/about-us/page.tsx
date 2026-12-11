import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import AboutUsPage from "@/features/about-us/AboutUsPage";
import {AboutDataProvider} from "@/features/about-us/AboutData";
import {readAbout} from "@/lib/server/about-store";
import {type AboutContentMap} from "@/lib/content/about-us";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}) {
 const {lang}=await searchParams;
 const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content:AboutContentMap={};
 try {content=Object.fromEntries((await readAbout(locale)).map(row=>[row.section,row.content]));} catch {console.error("About Us content unavailable; using page defaults.");}
 return <AboutDataProvider value={content}><AboutUsPage/></AboutDataProvider>;
}
