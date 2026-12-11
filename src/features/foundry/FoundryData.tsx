"use client";
import {createContext,useContext,type ReactNode} from "react";
import {FOUNDRY_DEFAULTS,type FoundryContent} from "@/lib/content/digital-pages";
const Context=createContext(FOUNDRY_DEFAULTS.en);
export function FoundryDataProvider({value,children}:{value:FoundryContent;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
export const useFoundry=()=>useContext(Context);
