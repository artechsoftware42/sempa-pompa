import {cookies,headers} from "next/headers";
import NotFoundPage from "@/features/not-found/NotFoundPage";
import {NOT_FOUND_DEFAULTS,type NotFoundContent} from "@/lib/content/not-found";
import {readDigitalPage} from "@/lib/server/digital-page-store";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
export default async function NotFound(){
 const locale=resolveSiteLocale((await headers()).get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value);
 let content=NOT_FOUND_DEFAULTS[locale].error_page;
 try{const rows=await readDigitalPage("404",locale);const row=rows.find(item=>item.section==="error_page");if(row)content=row.content as NotFoundContent["error_page"];}catch{console.error("404 content unavailable; using defaults.");}
 return <NotFoundPage content={content}/>;
}
