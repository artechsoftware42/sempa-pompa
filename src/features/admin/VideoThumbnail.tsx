"use client";
import {useEffect,useRef,useState} from "react";
import {LuPlay,LuVideo} from "react-icons/lu";

export default function VideoThumbnail({src}:{src:string}){
 const container=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{
  const element=container.current;if(!element)return;
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){setVisible(true);observer.disconnect();}},{rootMargin:"100px"});
  observer.observe(element);return()=>observer.disconnect();
 },[]);
 return <div ref={container} className="relative size-full overflow-hidden bg-[#edf3fa]" aria-hidden="true">
  {!ready&&!failed&&<div className="absolute inset-0 flex animate-pulse items-center justify-center text-blue-300"><LuVideo size={28}/></div>}
  {visible&&!failed&&<video src={src+"#t=0.1"} muted playsInline preload="metadata" disablePictureInPicture tabIndex={-1} className={"pointer-events-none size-full object-contain transition-opacity duration-300 "+(ready?"opacity-100":"opacity-0")} onLoadedMetadata={event=>{
   const video=event.currentTarget;
   if(video.duration>0)video.currentTime=Math.min(0.1,video.duration/2);
  }} onLoadedData={()=>setReady(true)} onSeeked={()=>setReady(true)} onError={()=>setFailed(true)}/>}
  {failed&&<div className="flex size-full flex-col items-center justify-center gap-2 text-slate-400"><LuVideo size={28}/><span className="text-[10px]">Video önizlemesi kullanılamıyor</span></div>}
  <span className="absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-full bg-[#133b60]/65 text-white shadow-sm"><LuPlay size={12}/></span>
 </div>;
}
