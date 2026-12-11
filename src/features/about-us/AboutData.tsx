"use client";
import {createContext,useContext} from "react";
import type {AboutContentMap,SectionKey} from "@/lib/content/about-us";
const Context=createContext<AboutContentMap>({});
export function AboutDataProvider({value,children}:{value:AboutContentMap;children:React.ReactNode}) {return <Context.Provider value={value}>{children}</Context.Provider>;}
export function useAboutSection<T>(key:SectionKey,fallback:T):T {return (useContext(Context)[key] as T|undefined)??fallback;}
