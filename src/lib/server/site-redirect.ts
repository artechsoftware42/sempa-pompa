import "server-only";
import {headers,cookies} from "next/headers";
import {redirect} from "next/navigation";
import {readRouting} from "./routing-store";
import {publicHref} from "@/lib/routing/config";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
export async function siteRedirect(href:string):Promise<never>{const h=await headers(),locale=resolveSiteLocale(h.get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value),config=await readRouting();redirect(publicHref(href,locale,config,"/","https://"+(h.get("host")??"sempa.invalid")));}
