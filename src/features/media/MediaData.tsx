"use client";
import {createContext,useContext,type ReactNode} from "react";
import {MEDIA_DEFAULTS,type MediaContent} from "@/lib/content/digital-pages";
import type {Locale} from "@/lib/content/about-us";
const Context=createContext<{content:MediaContent;locale:Locale}>({content:MEDIA_DEFAULTS.en,locale:"en"});
export function MediaDataProvider({value,locale,children}:{value:MediaContent;locale:Locale;children:ReactNode}){return <Context.Provider value={{content:value,locale}}>{children}</Context.Provider>;}
export const useMediaContent=()=>useContext(Context);
