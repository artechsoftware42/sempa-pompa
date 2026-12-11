"use client";
import {createContext,useContext,useEffect,useState} from "react";
import {useSiteRouting} from "@/components/routing/RoutingProvider";
import {SEMPA_GLOBAL_DEFAULT,SEMPA_GLOBAL_DEFAULTS,type SempaGlobalContent} from "@/lib/content/sempa-global";
import type {Locale} from "@/lib/content/about-us";
const Context=createContext<SempaGlobalContent>(SEMPA_GLOBAL_DEFAULT);
export function SempaGlobalData({children}:{children:React.ReactNode}){
 const {locale}=useSiteRouting();
 const [data,setData]=useState<Partial<Record<Locale,SempaGlobalContent>>>({});
 useEffect(()=>{const controller=new AbortController();fetch("/api/content/components/sempa-global",{cache:"no-store",signal:controller.signal}).then(response=>{if(!response.ok)throw new Error("Content unavailable");return response.json();}).then(result=>setData(result.content)).catch(()=>{});return()=>controller.abort();},[]);
 return <Context.Provider value={data[locale]??SEMPA_GLOBAL_DEFAULTS[locale]}>{children}</Context.Provider>;
}
export function useSempaGlobal(){return useContext(Context);}
