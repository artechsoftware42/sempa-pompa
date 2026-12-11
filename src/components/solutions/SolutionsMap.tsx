"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useMemo, useCallback, type KeyboardEvent } from "react";
import {useVisualComponents} from "@/components/VisualComponentsData";
import {useOptionalProductData} from "@/features/products/ProductData";
import SolutionsSection, { SOLUTION_MAP_POINTS, type SolutionMapPoint } from "@/features/home/solutions/SolutionsSection";
import {AnimatePresence,motion,useIsPresent,useReducedMotion} from "framer-motion";
import useViewportVideo from "@/components/media/useViewportVideo";

export type SolutionMapDefinition = {
  id: string;
  label: string;
  /** Public image and video paths, or filenames relative to assetBase. */
  image: string;
  iconVideo: string;
  points: readonly SolutionMapPoint[];
};

// Each tab owns its artwork and preserves its existing marker coordinates.
export const DEFAULT_SOLUTION_MAPS: readonly SolutionMapDefinition[] = [
  { id: "water", label: "Water Treatment", image: "/components/solutions-map/1.webp", iconVideo: "Water Treatment.mp4", points: SOLUTION_MAP_POINTS },
  { id: "agriculture", label: "Agricultural Irrigation & Drainage", image: "/components/solutions-map/2.jpeg", iconVideo: "Agricultural Irrigation & Drainage.mp4", points: [
    { id: 1, x: 135, y: 275, label: "Irrigation intake" },
    { id: 2, x: 305, y: 140, label: "Field distribution" },
    { id: 3, x: 470, y: 285, label: "Drainage station" },
    { id: 4, x: 580, y: 100, label: "Reservoir supply" },
  ] },
  { id: "buildings", label: "Building Systems", image: "/components/solutions-map/3.jpeg", iconVideo: "Building System.mp4", points: [
    { id: 1, x: 90, y: 310, label: "Coastal building supply" },
    { id: 2, x: 165, y: 160, label: "Service plant" },
    { id: 3, x: 270, y: 70, label: "Building water treatment" },
    { id: 4, x: 350, y: 235, label: "Pressure boosting" },
    { id: 5, x: 435, y: 85, label: "Cooling systems" },
    { id: 6, x: 515, y: 190, label: "Heating network" },
    { id: 7, x: 585, y: 325, label: "Urban supply" },
    { id: 8, x: 625, y: 135, label: "Elevated installations" },
    { id: 9, x: 240, y: 330, label: "Fire protection" },
  ] },
  { id: "power", label: "Power Plants", image: "/components/solutions-map/4.png", iconVideo: "powerplant.mp4", points: [
    { id: 1, x: 120, y: 235, label: "Process intake" },
    { id: 2, x: 285, y: 100, label: "Cooling water" },
    { id: 3, x: 400, y: 205, label: "Plant circulation" },
    { id: 4, x: 535, y: 70, label: "Energy production" },
    { id: 5, x: 605, y: 285, label: "Process discharge" },
  ] },
];

function TabVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const poster = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  useViewportVideo(ref);
  useEffect(() => {
    const video = ref.current;
    const canvas = poster.current;
    if (!video || !canvas) return;
    const retainFrame = () => {
      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
      const context = canvas.getContext("2d");
      if (!context) return;
      const side = Math.min(video.videoWidth, video.videoHeight);
      context.fillStyle = "#fff";
      context.fillRect(0, 0, 128, 128);
      context.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, 128, 128);
    };
    retainFrame();
    video.addEventListener("loadeddata", retainFrame);
    video.addEventListener("pause", retainFrame);
    return () => {
      video.removeEventListener("loadeddata", retainFrame);
      video.removeEventListener("pause", retainFrame);
    };
  }, [src]);
  return <span className="relative isolate block size-full overflow-hidden bg-white [transform:translateZ(0)] [backface-visibility:hidden]">
    <canvas ref={poster} width={128} height={128} aria-hidden="true" className="absolute inset-0 size-full bg-white" />
    <video ref={ref} muted loop playsInline preload="none" aria-hidden="true"
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)}
      className="absolute inset-0 size-full bg-white object-cover [transform:translateZ(0)] [backface-visibility:hidden]"
      style={{ opacity: playing ? 1 : 0 }}>
      <source data-video-src={src} type="video/mp4"/>
    </video>
  </span>;
}

/** Fade only: camera/popup transforms remain owned by the existing scene. */
function MapLayer({children,fullscreen}:{children:React.ReactNode;fullscreen:boolean}){
 const present=useIsPresent(),reduced=useReducedMotion();
 return <motion.div className={`col-start-1 row-start-1 min-w-0 ${fullscreen?'h-full':''}`} aria-hidden={!present} inert={!present}
  initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
  transition={{duration:reduced?0:.65,ease:[.22,1,.36,1]}}>{children}</motion.div>;
}

export default function SolutionsMap({ assetBase = "/pump-series", maps: providedMaps, fullscreen = false }: {
  assetBase?: string;
  maps?: readonly SolutionMapDefinition[];
  fullscreen?: boolean;
}) {
  const content=useVisualComponents().solutions_map,products=useOptionalProductData();
  const applications=products?.value.product_applications.applications;
  const maps:readonly SolutionMapDefinition[]=useMemo(()=>providedMaps??content.entries.map(entry=>{const assets=content.images[entry.id];return {id:entry.id,label:applications?.find(app=>app.id===entry.applicationId)?.title??entry.label,image:assets.map,iconVideo:assets.tabIcon,points:entry.points.map(point=>({id:point.id,label:point.label,x:Number(point.x),y:Number(point.y),products:point.products.map(product=>({id:product.id,label:product.label,src:assets.points[point.id]?.[product.id]??'',alt:product.label}))}))};}),[providedMaps,content,applications]);
  const id = useId();
  const [selected, setSelected] = useState(maps[0]?.id);
  const active = maps.find(map => map.id === selected) ?? maps[0];
  const tabs = useRef<HTMLDivElement>(null);
  const [pendingMap,setPendingMap]=useState<string|null>(null);
  const request=useRef(0),prepared=useRef(new Map<string,Promise<void>>());
  const resolve=useCallback((file:string)=>/^(https?:)?\//.test(file)?file:`${assetBase}/${file}`,[assetBase]);
  const prepare=useCallback((file:string)=>{
    const src=resolve(file),cached=prepared.current.get(src);if(cached)return cached;
    const ready=new Promise<void>(done=>{
      const image=new window.Image();let finished=false;
      const finish=()=>{if(finished)return;finished=true;clearTimeout(timeout);image.onload=image.onerror=null;done();};
      const timeout=window.setTimeout(finish,4000);
      image.onload=()=>{void image.decode().catch(()=>{}).then(finish);};image.onerror=finish;image.src=src;
      if(image.complete)void image.decode().catch(()=>{}).then(finish);
    });prepared.current.set(src,ready);return ready;
  },[resolve]);
  useEffect(()=>()=>{request.current++;},[]);
  const chooseMap=(nextId:string)=>{
    const version=++request.current,next=maps.find(map=>map.id===nextId);if(!next)return;
    if(next.id===active?.id){setPendingMap(null);return;}
    setPendingMap(next.id);
    void prepare(next.image).then(()=>{if(request.current!==version)return;setSelected(next.id);setPendingMap(null);});
  };
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = maps.findIndex(map => map.id === (pendingMap??active?.id));
    const next = event.key === "ArrowRight" ? (current + 1) % maps.length : event.key === "ArrowLeft" ? (current - 1 + maps.length) % maps.length : event.key === "Home" ? 0 : event.key === "End" ? maps.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    chooseMap(maps[next].id);
    tabs.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }
  if (!active) return null;
  return <div data-solutions-map data-map-id={active.id} className={`relative ${fullscreen ? "h-full" : ""}`}>
    <div className={`grid ${fullscreen?"h-full":""}`} aria-busy={pendingMap!==null} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${active.id}`}>
      <AnimatePresence initial={false}><MapLayer key={`${active.id}-${active.image}`} fullscreen={fullscreen}><SolutionsSection variant="catalog" assetBase={assetBase} mapImage={resolve(active.image)} mapPoints={active.points} waveMarkers fullscreen={fullscreen} mobileHome={fullscreen}/></MapLayer></AnimatePresence>
    </div>
    <div ref={tabs} data-map-videos role="tablist" aria-label="Choose solution map" onKeyDown={onKeyDown} className={`absolute left-1/2 z-40 isolate flex [transform:translateZ(0)] [backface-visibility:hidden] -translate-x-1/2 gap-1.5 md:gap-2 lg:gap-3 ${fullscreen ? "bottom-6 md:bottom-8" : "bottom-[14%]"}`}>
      {maps.map(map => <button key={map.id} id={`${id}-${map.id}`} type="button" role="tab" aria-label={map.label} aria-selected={map.id === active.id} aria-controls={`${id}-panel`} tabIndex={map.id === active.id ? 0 : -1} title={map.label} onPointerEnter={()=>{void prepare(map.image);}} onFocus={()=>{void prepare(map.image);}} aria-busy={pendingMap===map.id} onClick={() => chooseMap(map.id)} className="relative isolate block size-11 shrink-0 cursor-pointer [transform:translateZ(0)] [backface-visibility:hidden] overflow-hidden rounded-lg border border-white/90 bg-white shadow-[0_5px_14px_#0d579225] transition-shadow aria-selected:border-[#005eff] aria-selected:shadow-[0_0_0_2px_#005eff,0_5px_18px_#005eff35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005eff] md:size-14 lg:size-[clamp(56px,5.1vw,71px)] motion-reduce:transition-none">
        {/\.(mp4|mov|webm)(?:[?#]|$)/i.test(map.iconVideo)?<TabVideo key={map.iconVideo} src={resolve(map.iconVideo)}/>:<Image src={resolve(map.iconVideo)} alt="" fill sizes="71px" className="size-full object-contain"/>}
      </button>)}
    </div>
  </div>;
}
