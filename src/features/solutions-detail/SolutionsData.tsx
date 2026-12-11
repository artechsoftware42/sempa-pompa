"use client";
import {createContext,useContext,type ReactNode} from 'react';
import {SOLUTIONS_DEFAULTS,type SolutionsContent,type SolutionAssets} from '@/lib/content/solutions';
import type {Locale} from '@/lib/content/about-us';
import type {Solution} from './solutions';
const Context=createContext<{content:SolutionsContent;locale:Locale;siteKey:string}>({content:SOLUTIONS_DEFAULTS.en,locale:'en',siteKey:''});
export function SolutionsDataProvider({value,locale,children,siteKey=''}:{value:SolutionsContent;locale:Locale;children:ReactNode;siteKey?:string}){return <Context.Provider value={{content:value,locale,siteKey}}>{children}</Context.Provider>;}
export const useSolutions=()=>useContext(Context);
export function solutionViews(content:SolutionsContent):Solution[]{const images=content.solution_records.images as Record<string,SolutionAssets>;return content.solution_records.solutions.map(s=>({slug:s.slug,title:s.title,category:s.categoryId,headingTitle:s.heading.title||s.title,description:s.heading.description,image:images[s.id]?.map??'',hotspots:s.hotspots.map(h=>({id:h.id,title:h.title,x:Number(h.x),y:Number(h.y),products:h.products.map(p=>({id:p.id,name:p.name,alt:p.name,image:images[s.id]?.points[h.id]?.[p.id]||null}))}))}));}
