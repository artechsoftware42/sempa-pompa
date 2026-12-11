"use client";
import {createContext,useContext} from 'react';
import {HOME_DEFAULTS,type HomeContent} from '@/lib/content/home';
import {NEWS_DEFAULTS,dateLabel,orderedNews,type NewsContent} from '@/lib/content/news';
import type {Locale} from '@/lib/content/about-us';
import {EVENTS_DEFAULTS,upcomingEvents,eventCalendar,type EventsContent} from '@/lib/content/events';
const Context=createContext<{content:HomeContent;news:NewsContent;events:EventsContent;today:string;locale:Locale}|null>(null);
export function HomeDataProvider({content,news,events,today,locale,children}:{content:HomeContent;news:NewsContent;events:EventsContent;today:string;locale:Locale;children:React.ReactNode}){return <Context.Provider value={{content,news,events,today,locale}}>{children}</Context.Provider>;}
export const useOptionalHomeContent=()=>useContext(Context)?.content;
export const useHomeLocale=()=>useContext(Context)?.locale??'en';
export const useHomeContent=()=>useContext(Context)?.content??HOME_DEFAULTS.en;
export const useUpcomingEventContent=()=>useContext(Context)?.events.upcoming_events??EVENTS_DEFAULTS.en.upcoming_events;
export function useUpcomingEvents(){const value=useContext(Context);return upcomingEvents((value?.events??EVENTS_DEFAULTS.en).upcoming_events.events,value?.today??new Date().toISOString().slice(0,10));}
export function useHomeEventDates(){const events=useUpcomingEvents(),value=useContext(Context);return eventCalendar(events,value?.today??new Date().toISOString().slice(0,10));}
export function useHomeNewsItems(){const value=useContext(Context),news=value?.news??NEWS_DEFAULTS.en,locale=value?.locale??'en',limit=Math.max(1,Math.min(100,Math.floor(value?.content.home_news.newsLimit??10)));return orderedNews(news.news_articles.articles).slice(0,limit).map((a,index)=>({id:index+1,category:news.news_categories.categories.find(c=>c.id===a.categoryId)?.title??'',title:a.introduction.title||a.title,description:a.introduction.description,date:dateLabel(a.date,locale),image:(news.news_articles.images as Record<string,{color:string}>)[a.id]?.color??'/home/home-news/news.jpg',href:'/news-detail?slug='+encodeURIComponent(a.slug)}));}
export function homeLines(text:string,reference:string[]):string[]{if(text===reference.join(' '))return reference;const words=text.trim().split(/\s+/),count=Math.min(reference.length,words.length);if(count<2)return [text];const lines:string[]=[];let at=0;for(let line=0;line<count;line++){const remaining=words.slice(at).join(' ').length,target=remaining/(count-line);let end=at+1;while(end<words.length-(count-line-1)&&words.slice(at,end).join(' ').length<target)end++;lines.push(words.slice(at,end).join(' '));at=end;}return lines;}
