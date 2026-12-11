"use client";
import {createContext,useContext} from 'react';
import {useSiteRouting} from '@/components/routing/RoutingProvider';
import {VISUAL_DEFAULTS,type VisualContent} from '@/lib/content/visual-components';
import type {Locale} from '@/lib/content/about-us';
const Context=createContext<Record<Locale,VisualContent>>(VISUAL_DEFAULTS);
export function VisualComponentsProvider({content,children}:{content:Record<Locale,VisualContent>;children:React.ReactNode}){return <Context.Provider value={content}>{children}</Context.Provider>;}
export function useVisualComponents(){const {locale}=useSiteRouting();return useContext(Context)[locale]??VISUAL_DEFAULTS.en;}
