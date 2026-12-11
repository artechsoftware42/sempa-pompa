"use client";
import {useSiteRouting} from "@/components/routing/RoutingProvider";
import {createContext,useContext,useMemo,type ReactNode} from "react";
import {HISTORY_DEFAULTS,type HistoryContent} from "@/lib/content/digital-pages";
import type {Locale} from "@/lib/content/about-us";
const LanguageContext=createContext<Locale>("en");
const Context=createContext(HISTORY_DEFAULTS.en);
export function HistoryDataProvider({value,locale,children}:{value:HistoryContent;locale:Locale;children:ReactNode}){return <LanguageContext.Provider value={locale}><Context.Provider value={value}>{children}</Context.Provider></LanguageContext.Provider>;}
export function useHistoryHref(){const locale=useContext(LanguageContext);const {href}=useSiteRouting();return (year?:number)=>href("/history"+(year===undefined?"":"?year="+year),locale);}
export const useHistory=()=>useContext(Context);
const positions=[{x:"11.23%",y:"93.59%",phase:"-0.35s"},{x:"33.95%",y:"83.46%",phase:"-1.4s"},{x:"55.99%",y:"76.30%",phase:"-2.25s"},{x:"76.85%",y:"68.26%",phase:"-0.9s"}];
export function useHistoryTimeline(){const data=useHistory();return useMemo(()=>{
 const HISTORY_EVENTS=data.milestones.groups.flatMap(group=>group.cards).sort((a,b)=>a.year-b.year);
 const HISTORY_POINTS=data.milestones.groups.map((group,i)=>({...group,...positions[i],targetYear:group.cards.length?Math.min(...group.cards.map(card=>card.year)):[1980,1990,2020,new Date().getFullYear()][i]}));
 const historyRises=[0];for(let i=1;i<HISTORY_EVENTS.length;i++){const gap=Math.max(0,HISTORY_EVENTS[i].year-HISTORY_EVENTS[i-1].year);historyRises.push(historyRises[i-1]+(i%2===0?Math.min(185,160+gap*8):Math.min(64,44+gap*6)));}
 const largestWindowRise=historyRises.reduce((largest,rise,i)=>Math.max(largest,historyRises[Math.min(historyRises.length-1,i+3)]-rise),1);
 const first=HISTORY_EVENTS[0],mobileOverviewPoints=[...(first?[{id:first.id,year:String(first.year),label:first.category,description:first.title,phase:positions[0].phase,targetYear:first.year}]:[]),...HISTORY_POINTS];
 return {HISTORY_EVENTS,HISTORY_POINTS,historyRises,largestWindowRise,mobileOverviewPoints};
 },[data]);}
export type HistoryPoint=ReturnType<typeof useHistoryTimeline>["HISTORY_POINTS"][number];
