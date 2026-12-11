"use client";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import {GLOBAL_DEFAULTS,type GlobalContent} from "@/lib/content/digital-pages";
import type {Locale} from "@/lib/content/about-us";
const Context=createContext({content:GLOBAL_DEFAULTS.en,locale:"en" as Locale,siteKey:""});
export function GlobalDataProvider({value,locale="en",siteKey="",children}:{value:GlobalContent;locale?:Locale;siteKey?:string;children:ReactNode}){return <Context.Provider value={{content:value,locale,siteKey}}>{children}</Context.Provider>;}
export const useGlobalContent=()=>useContext(Context).content;
export const useGlobalFormConfig=()=>useContext(Context);
export const useGlobalLocale=()=>useContext(Context).locale;
/** Match the original English line rhythm while allowing independently edited translations. */
export function balancedCopyLines(text:string,reference:string[]):string[]{
 if(text.includes("\n"))return text.split(/\n/).map(line=>line.trim()).filter(Boolean);
 if(text===reference.join(" "))return reference;
 const words=text.trim().split(/\s+/).filter(Boolean),count=Math.min(reference.length,words.length),lines:string[]=[];
 for(let i=0;i<count;i++){
  const target=words.join(" ").length/(count-i);
  let line=words.shift()??"";
  while(words.length>count-i-1&&line.length+1+words[0].length/2<target)line+=" "+words.shift();
  lines.push(line);
 }
 if(words.length)lines[lines.length-1]+=" "+words.join(" ");
 return lines;
}
export function GlobalCopy({text,lines,nowrap=false,balanced=false,fitText=true}:{text:string;lines:string[];nowrap?:boolean;balanced?:boolean;fitText?:boolean}){
 const host=useRef<HTMLSpanElement>(null),[scale,setScale]=useState(1),reference=lines.join("\n");
 useEffect(()=>{
  if(!balanced||!fitText||!host.current)return;
  const element=host.current;
  function fit(){
   if(getComputedStyle(element).getPropertyValue("--copy-fit").trim()!=="1"){setScale(1);return;}
   const parentSize=parseFloat(getComputedStyle(element.parentElement!).fontSize),size=parseFloat(getComputedStyle(element).fontSize),available=element.getBoundingClientRect().width;
   const widths=Array.from(element.querySelectorAll("[data-copy-line]")).map(line=>{const range=document.createRange();range.selectNodeContents(line);return range.getBoundingClientRect().width;});
   const longest=Math.max(0,...widths);if(!parentSize||!available||!longest)return;
   const next=Math.min(1,(available-1)*(size/parentSize)/longest);setScale(previous=>Math.abs(previous-next)<.002?previous:next);
  }
  const observer=new ResizeObserver(fit);observer.observe(element);document.fonts.addEventListener("loadingdone",fit);let active=true;void document.fonts.ready.then(()=>{if(active)fit();});fit();
  return()=>{active=false;observer.disconnect();document.fonts.removeEventListener("loadingdone",fit);};
 },[text,balanced,reference,fitText]);
 const copy=balanced?balancedCopyLines(text,lines):text===lines.join(" ")?lines:null;
 if(balanced)return <span ref={host} data-balanced-copy className="block min-w-0 max-w-full [--copy-fit:0] xl:[--copy-fit:1]" style={{fontSize:(fitText?scale:1)*100+"%"}}>{copy?.map((line,i)=><span data-copy-line className="block xl:whitespace-nowrap" key={i}>{line}</span>)}</span>;
 return copy?<>{copy.map((line,i)=><span className={nowrap?"block xl:whitespace-nowrap":"block"} key={i}>{line}{i<copy.length-1?" ":""}</span>)}</>:<span className="block whitespace-normal break-words">{text}</span>;
}
export function globalHeadingLines(title:string){if(title==="Global Export & Distribution Network")return ["Global Export","& Distribution","Network"];const words=title.trim().split(/\s+/),lines:string[]=[];for(let remaining=3;remaining>0&&words.length;remaining--){const target=words.join(" ").length/remaining;let line=words.shift()!;while(words.length>remaining-1&&line.length+words[0].length/2<target)line+=" "+words.shift();lines.push(line);}return lines;}
