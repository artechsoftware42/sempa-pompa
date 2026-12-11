"use client";
import {createContext,useContext} from 'react';
import {useSiteRouting} from '@/components/routing/RoutingProvider';
import {CHROME_DEFAULTS,chromeAsset,type ChromeContent} from '@/lib/content/site-chrome';
import type {Locale} from '@/lib/content/about-us';
const ChromeContext=createContext<Record<Locale,ChromeContent>>(CHROME_DEFAULTS);
export function ChromeContentProvider({content,children}:{content:Record<Locale,ChromeContent>;children:React.ReactNode}){return <ChromeContext.Provider value={content}>{children}</ChromeContext.Provider>;}
export function useChromeContent(){const {locale}=useSiteRouting(),content=useContext(ChromeContext)[locale]??CHROME_DEFAULTS.en;return {...content,headerAsset:(path:string)=>chromeAsset(content.chrome_header,path),footerAsset:(path:string)=>chromeAsset(content.chrome_footer,path)};}
