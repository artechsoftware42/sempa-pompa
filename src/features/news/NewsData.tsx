"use client";
import {createContext,useContext,type ReactNode} from "react";
import {NEWS_DEFAULTS,orderedNews,newsHref,newsParagraphs,dateLabel,type NewsContent,type NewsArticle} from "@/lib/content/news";
import type {Locale} from "@/lib/content/about-us";
const Context=createContext<{content:NewsContent;locale:Locale}>({content:NEWS_DEFAULTS.en,locale:"en"});
export function NewsDataProvider({value,locale,children}:{value:NewsContent;locale:Locale;children:ReactNode}){return <Context.Provider value={{content:value,locale}}>{children}</Context.Provider>;}
export const useNews=()=>useContext(Context);
export function useNewsItems(){const {content,locale}=useNews();return orderedNews(content.news_articles.articles).map(article=>newsCard(article,content,locale));}
export function newsCard(article:NewsArticle,content:NewsContent,locale:Locale){const images=(content.news_articles.images as Record<string,{color:string;grayscale:string;album:string}>)[article.id];return {...article,description:newsParagraphs(article.body)[0]??"",category:content.news_categories.categories.find(category=>category.id===article.categoryId)?.title??"",dateLabel:dateLabel(article.date,locale),image:images?.color??"/news-detail/news1.jpg",grayscale:images?.grayscale??images?.color??"/news-detail/haber.webp",href:newsHref(article)};}
export type NewsCard=ReturnType<typeof newsCard>;
export const newsUi={en:{empty:"No news in this category yet.",count:"News",preview:"Show colour photo",normal:"Show original photo"},tr:{empty:"Bu kategoride henüz haber bulunmuyor.",count:"Haber",preview:"Renkli görünüm",normal:"Normal görünüm"},es:{empty:"Todavía no hay noticias en esta categoría.",count:"Noticias",preview:"Ver foto en color",normal:"Ver foto original"},ru:{empty:"В этой категории пока нет новостей.",count:"Новости",preview:"Цветное фото",normal:"Исходное фото"}};
