"use client";
import {createContext,useContext} from "react";
import {CONTACT_DEFAULTS,type ContactContent} from "@/lib/content/contact";
import type {Locale} from "@/lib/content/about-us";
const SecurityContext=createContext("");
const Context=createContext<ContactContent>(CONTACT_DEFAULTS.en),LocaleContext=createContext<Locale>("en");
export function ContactDataProvider({value,locale,children,siteKey=""}:{value:ContactContent;locale:Locale;children:React.ReactNode;siteKey?:string}){return <SecurityContext.Provider value={siteKey}><LocaleContext.Provider value={locale}><Context.Provider value={value}>{children}</Context.Provider></LocaleContext.Provider></SecurityContext.Provider>;}
export function useContact(){return useContext(Context);}
export function useContactLocale(){return useContext(LocaleContext);}

export const useContactSiteKey=()=>useContext(SecurityContext);
