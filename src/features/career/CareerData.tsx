"use client";
import {createContext,useContext} from "react";
import type {Locale} from "@/lib/content/about-us";
import {CAREER_DEFAULTS,type CareerContent} from "@/lib/content/career";
const SecurityContext=createContext("");
const Context=createContext<CareerContent>(CAREER_DEFAULTS.en);
const LocaleContext=createContext<Locale>("en");
export function CareerDataProvider({value,children,locale="en",siteKey=""}:{value:CareerContent;children:React.ReactNode;locale?:Locale;siteKey?:string}){return <SecurityContext.Provider value={siteKey}><LocaleContext.Provider value={locale}><Context.Provider value={value}>{children}</Context.Provider></LocaleContext.Provider></SecurityContext.Provider>;}
export function useCareerLocale(){return useContext(LocaleContext);}
export function useCareer(){return useContext(Context);}

export const useCareerSiteKey=()=>useContext(SecurityContext);
