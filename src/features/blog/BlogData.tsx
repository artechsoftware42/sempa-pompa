"use client";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import {BLOG_DEFAULTS,blogExcerpt,type BlogContent,type BlogArticle,type BlogAssets} from "@/lib/content/blog";
import type {Locale} from "@/lib/content/about-us";
const Context=createContext<{content:BlogContent;locale:Locale}>({content:BLOG_DEFAULTS.en,locale:"en"});
export function BlogDataProvider({value,locale,children}:{value:BlogContent;locale:Locale;children:ReactNode}){return <Context.Provider value={{content:value,locale}}>{children}</Context.Provider>;}
export const useBlog=()=>useContext(Context);
export function blogCard(article:BlogArticle,content:BlogContent){return {...article,description:blogExcerpt(article),image:(content.blog_articles.images as Record<string,BlogAssets>)[article.id]?.cover??"/blog/news1.jpg"};}
export type BlogCardData=ReturnType<typeof blogCard>;
export const blogUi={en:{empty:"No articles in this category yet.",previous:"Previous page",next:"Next page"},tr:{empty:"Bu kategoride henüz yazı bulunmuyor.",previous:"Önceki sayfa",next:"Sonraki sayfa"},es:{empty:"Todavía no hay artículos en esta categoría.",previous:"Página anterior",next:"Página siguiente"},ru:{empty:"В этой категории пока нет статей.",previous:"Предыдущая страница",next:"Следующая страница"}};
export function BlogViewCounter({articleId,initialViews,label}:{articleId:string;initialViews:number;label:string}){
 const [views,setViews]=useState(initialViews),event=useRef("");
 useEffect(()=>{let live=true;if(!event.current)event.current=crypto.randomUUID();const eventId=event.current;async function record(){for(let attempt=0;attempt<2;attempt++){try{const response=await fetch("/api/blog/views",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({articleId,eventId}),keepalive:true});if(response.ok){const result=await response.json();if(live)setViews(result.views);return;}if(response.status<500)return;}catch{} }}void record();return()=>{live=false;};},[articleId]);
 return <span data-blog-view-count={views}>{views.toLocaleString()} {label}</span>;
}
