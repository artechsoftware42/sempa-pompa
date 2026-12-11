import "server-only";
import {cache} from "react";
import {NEWS_DEFAULTS,type NewsContent} from "@/lib/content/news";
import type {Locale} from "@/lib/content/about-us";
import {readDigitalPage,digitalConfig} from "./digital-page-store";
export const readNewsContent=cache(async(locale:Locale):Promise<NewsContent>=>{try{const rows=await readDigitalPage("news",locale);if(rows.length!==digitalConfig("news").sections.length)throw Error("Incomplete news data");return Object.fromEntries(rows.map(row=>[row.section,row.content])) as NewsContent;}catch{console.error("News content unavailable; using defaults.");return NEWS_DEFAULTS[locale];}});
