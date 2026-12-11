"use client";
import {useEffect,useRef,useState} from 'react';
import type {Locale} from '@/lib/content/about-us';
import {FORM_SECURITY_COPY} from '@/lib/content/form-security';
type TurnstileAPI={render:(container:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void};
declare global {interface Window {turnstile?:TurnstileAPI}}
let loading:Promise<void>|undefined;
/** Only load after consent. Failed script downloads can be retried without discarding form fields. */
function loadAPI(){if(window.turnstile)return Promise.resolve();if(loading)return loading;loading=new Promise<void>((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;script.dataset.sempaTurnstile='true';let finished=false;const fail=()=>{if(finished)return;finished=true;clearTimeout(timer);script.remove();loading=undefined;reject(Error('script_unavailable'));};const timer=setTimeout(fail,15000);script.onload=()=>{if(finished)return;if(!window.turnstile){fail();return;}finished=true;clearTimeout(timer);resolve();};script.onerror=fail;document.head.appendChild(script);});return loading;}
export default function HumanVerification({siteKey,locale,resetKey,onTokenChange,enabled,action}:{siteKey:string;locale:Locale;resetKey:number;onTokenChange:(token:string)=>void;enabled:boolean;action:'contact'|'career'|'newsletter'|'e-service'|'global'}){
 const container=useRef<HTMLDivElement>(null),[compact,setCompact]=useState<boolean|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0),copy=FORM_SECURITY_COPY[locale];
 useEffect(()=>{if(!enabled)return;const element=container.current;if(!element)return;const form=element.closest('form');const measure=()=>setCompact(Math.min(element.clientWidth,form?.clientWidth??Infinity)<300);measure();const observer=new ResizeObserver(measure);observer.observe(element);if(form)observer.observe(form);return()=>observer.disconnect();},[enabled]);
 useEffect(()=>{
  if(!enabled||compact===null||!siteKey||!container.current)return;
  let live=true,id:string|undefined;onTokenChange('');const element=container.current;
  void loadAPI().then(()=>{if(!live||!window.turnstile)return;id=window.turnstile.render(element,{sitekey:siteKey,action,theme:'light',size:compact?'compact':'flexible',language:locale,'response-field':false,callback:(token:string)=>{if(live){setError('');onTokenChange(token);}},'expired-callback':()=>{if(live)onTokenChange('');},'timeout-callback':()=>{if(live){onTokenChange('');setError('timeout');}},'error-callback':(code:string)=>{if(live){onTokenChange('');setError(String(code));}return true;}});}).catch(()=>{if(live){onTokenChange('');setError('script_unavailable');}});
  return()=>{live=false;if(id&&window.turnstile)window.turnstile.remove(id);};
 },[enabled,compact,siteKey,locale,resetKey,onTokenChange,action,attempt]);
 if(!enabled)return null;
 return <div data-human-verification data-turnstile-error={error||undefined} role="group" aria-label={copy.label} className="mx-auto w-full max-w-[330px] min-w-0 text-center">
  <div ref={container} className="flex w-full min-w-0 justify-center" style={{minHeight:compact?140:65}}/>
  {(!siteKey||error)&&<div role="status" className="mt-2 text-xs leading-relaxed text-[#627f99]"><p>{copy.unavailable}</p>{siteKey&&<button type="button" onClick={()=>{onTokenChange('');setError('');setAttempt(value=>value+1);}} className="mt-2 rounded-lg border border-[#9eb7d0]/50 bg-white/60 px-4 py-2 text-xs text-[#0d5792]">{({en:'Try again',tr:'Tekrar dene',es:'Reintentar',ru:'Повторить'})[locale]}</button>}</div>}
 </div>;
}
