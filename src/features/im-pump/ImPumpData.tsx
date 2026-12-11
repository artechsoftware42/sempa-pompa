"use client";
import {createContext,useContext,type ReactNode} from "react";
import {IM_PUMP_DEFAULTS,type ImPumpContent} from "@/lib/content/digital-pages";
const Context=createContext(IM_PUMP_DEFAULTS.en);
export function ImPumpDataProvider({value,children}:{value:ImPumpContent;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
export const useImPump=()=>useContext(Context);
