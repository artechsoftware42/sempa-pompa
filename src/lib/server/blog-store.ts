import "server-only";
import {cache} from "react";
import {BLOG_DEFAULTS,type BlogContent} from "@/lib/content/blog";
import type {Locale} from "@/lib/content/about-us";
import {readDigitalPage,digitalConfig} from "./digital-page-store";
import {d1} from "./about-store";
export const readBlogContent=cache(async(locale:Locale):Promise<BlogContent>=>{try{const rows=await readDigitalPage("blog",locale);if(rows.length!==digitalConfig("blog").sections.length)throw Error("Incomplete blog data");return Object.fromEntries(rows.map(row=>[row.section,row.content])) as BlogContent;}catch{console.error("Blog content unavailable; using defaults.");return BLOG_DEFAULTS[locale];}});
export const readBlogViews=cache(async(articleId:string)=>{try{return Number((await d1({sql:"SELECT total AS content FROM blog_views WHERE article_id=?",params:[articleId]}))[0].results[0]?.content??0);}catch{return 0;}});
