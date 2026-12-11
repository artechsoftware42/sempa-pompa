"use client";
import {createContext,useContext,type ReactNode} from "react";
import {GREEN_PUMP_DEFAULTS,type GreenPumpContent} from "@/lib/content/digital-pages";
const Context=createContext(GREEN_PUMP_DEFAULTS.en);
export function GreenPumpDataProvider({value,children}:{value:GreenPumpContent;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
export const useGreenPump=()=>useContext(Context);
