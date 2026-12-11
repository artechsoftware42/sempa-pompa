"use client";
import {createContext,useContext,type ReactNode} from "react";
import {EMISSION_DEFAULTS,ESERVICE_DEFAULTS,FAQ_DEFAULTS,type FAQContent,type EmissionContent,type EServiceContent} from "@/lib/content/digital-pages";
const EmissionContext=createContext(EMISSION_DEFAULTS.en);
const EServiceContext=createContext(ESERVICE_DEFAULTS.en);
const EServiceFormContext=createContext<{locale:import("@/lib/content/about-us").Locale;siteKey:string}>({locale:"en",siteKey:""});
export const useEServiceFormContext=()=>useContext(EServiceFormContext);
export function EmissionDataProvider({value,children}:{value:EmissionContent;children:ReactNode}){return <EmissionContext.Provider value={value}>{children}</EmissionContext.Provider>;}
export function EServiceDataProvider({value,children,locale="en",siteKey=""}:{value:EServiceContent;children:ReactNode;locale?:import("@/lib/content/about-us").Locale;siteKey?:string}){return <EServiceFormContext.Provider value={{locale,siteKey}}><EServiceContext.Provider value={value}>{children}</EServiceContext.Provider></EServiceFormContext.Provider>;}
export const useEmission=()=>useContext(EmissionContext);
export const useEService=()=>useContext(EServiceContext);

const FAQContext=createContext(FAQ_DEFAULTS.en);
export function FAQDataProvider({value,children}:{value:FAQContent;children:ReactNode}){return <FAQContext.Provider value={value}>{children}</FAQContext.Provider>;}
export const useFAQ=()=>useContext(FAQContext);
