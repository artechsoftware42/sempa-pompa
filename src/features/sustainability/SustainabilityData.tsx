"use client";
import {createContext,useContext,type ReactNode} from "react";
import {SUSTAINABILITY_DEFAULTS,type SustainabilityContent} from "@/lib/content/digital-pages";
const Context=createContext(SUSTAINABILITY_DEFAULTS.en);
export function SustainabilityDataProvider({value,children}:{value:SustainabilityContent;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
export const useSustainability=()=>useContext(Context);
