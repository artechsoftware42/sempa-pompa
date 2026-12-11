"use client";
import {createContext,useContext,type ReactNode} from "react";
import {QUALITY_DEFAULTS,type QualityContent} from "@/lib/content/digital-pages";
const Context=createContext(QUALITY_DEFAULTS.en);
export function QualityDataProvider({value,children}:{value:QualityContent;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
export const useQuality=()=>useContext(Context);
