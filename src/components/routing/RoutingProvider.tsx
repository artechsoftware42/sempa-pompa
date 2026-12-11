"use client";
import {createContext,useContext,useEffect,useMemo,useCallback,type ReactNode} from "react";
import {usePathname,useRouter} from "next/navigation";
import {canonicalPath,canonicalPage,publicHref,routeAtPath,sectionForHash,ROUTE_LOCALES,type RoutingConfig,defaultRouting} from "@/lib/routing/config";
import type {Locale} from "@/lib/content/about-us";
type Value={config:RoutingConfig;locale:Locale;canonical:string;origin:string;href:(href:string,locale?:Locale)=>string};
const defaults=defaultRouting();const Context=createContext<Value>({config:defaults,locale:"en",canonical:"/",origin:"https://sempa.invalid",href:href=>href});
export function RoutingProvider({config,initialPath,initialLocale,origin,children}:{config:RoutingConfig;initialPath:string;initialLocale:Locale;origin:string;children:ReactNode}){
 const nextPath=usePathname(),match=routeAtPath(nextPath??initialPath,config),prefix=(nextPath??initialPath).split("/")[1] as Locale,locale=match&&!match.alias?match.locale:ROUTE_LOCALES.includes(prefix)?prefix:initialLocale,canonical=match?canonicalPath(match.page.id):nextPath;
 const href=useCallback((value:string,language=locale)=>publicHref(value,language,config,canonical,origin),[locale,config,canonical,origin]);
 const value=useMemo(()=>({config,locale,canonical,origin,href}),[config,locale,canonical,origin,href]);
 return <Context.Provider value={value}><AnchorAliases/>{children}</Context.Provider>;
}
export const useSiteRouting=()=>useContext(Context);
export function useSitePathname(){return useSiteRouting().canonical;}
export function useSiteRouter(){const router=useRouter(),{href}=useSiteRouting();return useMemo(()=>({...router,push:(url:string,options?:Parameters<typeof router.push>[1])=>router.push(href(url),options),replace:(url:string,options?:Parameters<typeof router.replace>[1])=>router.replace(href(url),options)}),[router,href]);}
function AnchorAliases(){
 const {config,locale,canonical}=useSiteRouting();const pathname=usePathname();
 useEffect(()=>{
  if(canonical.startsWith("/admin"))return;const page=canonicalPage(canonical,config);if(!page)return;let frame=0,scrolled=false;
  const container=document.createElement("div");container.setAttribute("data-localized-anchor-layer","");container.setAttribute("aria-hidden","true");Object.assign(container.style,{position:"absolute",top:"0px",left:"0px",width:"0px",height:"0px",pointerEvents:"none"});document.body.append(container);
  function sync(){for(const section of page!.sections){const target=document.getElementById(section.id),name=section.anchors[locale];if(!target||name===section.id)continue;let alias=document.getElementById(name);if(!alias){alias=document.createElement("span");alias.id=name;alias.setAttribute("data-localized-anchor",section.id);alias.setAttribute("aria-hidden","true");Object.assign(alias.style,{position:"absolute",height:"0px",width:"0px",scrollMarginTop:"var(--site-header-height,97px)",pointerEvents:"none"});container.append(alias);}alias.style.top=(target.getBoundingClientRect().top+window.scrollY)+"px";alias.style.left="0px";}
   if(!scrolled&&location.hash){const section=sectionForHash(page!,location.hash,config),target=section&&document.getElementById(section.id);if(target){const hash="#"+section!.anchors[locale];if(location.hash!==hash)history.replaceState(history.state,"",location.pathname+location.search+hash);target.scrollIntoView({block:"start",behavior:"instant"});scrolled=true;}}
  }
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync);};const changed=()=>{scrolled=false;schedule();};const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true});const resized=new ResizeObserver(schedule);resized.observe(document.body);window.addEventListener("hashchange",changed);window.addEventListener("pointerdown",schedule,true);window.addEventListener("resize",schedule);schedule();return()=>{cancelAnimationFrame(frame);observer.disconnect();resized.disconnect();window.removeEventListener("hashchange",changed);window.removeEventListener("pointerdown",schedule,true);window.removeEventListener("resize",schedule);container.remove();};
 },[config,locale,canonical,pathname]);return null;
}
