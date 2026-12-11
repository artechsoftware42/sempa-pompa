"use client";
import Image from "next/image";
import {useEffect,useId,useRef,useState,type ReactNode} from "react";
import {LuX} from "react-icons/lu";
import {useGlobalLocale} from "./GlobalData";

export default function GlobalCertificateViewer({source,label,className,children}:{source:string;label:string;className?:string;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),titleId=useId(),[open,setOpen]=useState(false),locale=useGlobalLocale();
 const closeLabel={en:"Close certificate",tr:"Sertifikayı kapat",es:"Cerrar certificado",ru:"Закрыть сертификат"}[locale];
 const isPdf=/\.pdf(?:[?#]|$)/i.test(source);
 useEffect(()=>{
  if(!open)return;
  const root=document.documentElement,previous=root.style.overflow;
  root.style.overflow="hidden";
  return()=>{root.style.overflow=previous;};
 },[open]);
 function show(){dialog.current?.showModal();setOpen(true);}
 return <>
  <button type="button" className={className} onClick={show} aria-haspopup="dialog">{children}</button>
  <dialog ref={dialog} aria-labelledby={titleId} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close();}} data-lenis-prevent className="m-auto max-h-[94svh] w-[calc(100%-24px)] max-w-[1100px] overflow-hidden rounded-3xl border border-[#a9c6df] bg-[#eff7ff] p-3 text-[#183c65] shadow-[0_30px_100px_#071e45aa] backdrop:bg-[#092342]/70 backdrop:backdrop-blur-sm sm:w-[calc(100%-48px)] sm:p-5">
   <div className="flex items-center justify-between gap-4 px-2 pb-3 sm:pb-4"><h2 id={titleId} className="m-0 text-base font-semibold sm:text-xl">{label}</h2><button type="button" aria-label={closeLabel} onClick={()=>dialog.current?.close()} className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#bdd1e4] bg-white text-[#0d5792] transition hover:bg-[#ddecfa] focus-visible:outline-2 focus-visible:outline-[#005eff]"><LuX size={22}/></button></div>
   <div className="max-h-[78svh] overflow-auto overscroll-contain rounded-2xl border border-[#c2d7e9] bg-white p-2 shadow-inner sm:p-4">
    {open&&(isPdf?<iframe src={source} title={label} className="block h-[74svh] w-full border-0"/>:<Image src={source} alt={label} width={1600} height={2000} unoptimized className="mx-auto block h-auto max-h-[74svh] w-full object-contain"/>)}
   </div>
  </dialog>
 </>;
}
