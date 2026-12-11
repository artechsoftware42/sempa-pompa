import {siteRedirect} from "@/lib/server/site-redirect";
import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){
 const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
 await siteRedirect("/media/all-catalog?lang="+locale);
}
