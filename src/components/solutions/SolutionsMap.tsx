"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import SolutionsSection, { SOLUTION_MAP_POINTS, type SolutionMapPoint } from "@/features/home/solutions/SolutionsSection";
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

export default function SolutionsMap({ assetBase = "/pump-series", maps = DEFAULT_SOLUTION_MAPS, fullscreen = false }: {
  assetBase?: string;
  maps?: readonly SolutionMapDefinition[];
  fullscreen?: boolean;
}) {
  const id = useId();
  const [selected, setSelected] = useState(maps[0]?.id);
  const active = maps.find(map => map.id === selected) ?? maps[0];
  const tabs = useRef<HTMLDivElement>(null);
  const resolve = (file: string) => file.startsWith("/") ? file : `${assetBase}/${file}`;
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = maps.findIndex(map => map.id === active?.id);
    const next = event.key === "ArrowRight" ? (current + 1) % maps.length : event.key === "ArrowLeft" ? (current - 1 + maps.length) % maps.length : event.key === "Home" ? 0 : event.key === "End" ? maps.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setSelected(maps[next].id);
    tabs.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }
  if (!active) return null;
  return <div data-solutions-map data-map-id={active.id} className={`relative ${fullscreen ? "h-full" : ""}`}>
    <div className={fullscreen ? "h-full" : undefined} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${active.id}`}>
      <SolutionsSection key={`${active.id}-${active.image}`} variant="catalog" assetBase={assetBase} mapImage={resolve(active.image)} mapPoints={active.points} waveMarkers fullscreen={fullscreen} mobileHome={fullscreen}/>
    </div>
    <div ref={tabs} data-map-videos role="tablist" aria-label="Choose solution map" onKeyDown={onKeyDown} className={`absolute left-1/2 z-40 isolate flex [transform:translateZ(0)] [backface-visibility:hidden] -translate-x-1/2 gap-1.5 md:gap-2 lg:gap-3 ${fullscreen ? "bottom-6 md:bottom-8" : "bottom-[14%]"}`}>
      {maps.map(map => <button key={map.id} id={`${id}-${map.id}`} type="button" role="tab" aria-label={map.label} aria-selected={map.id === active.id} aria-controls={`${id}-panel`} tabIndex={map.id === active.id ? 0 : -1} title={map.label} onClick={() => setSelected(map.id)} className="relative isolate block size-11 shrink-0 cursor-pointer [transform:translateZ(0)] [backface-visibility:hidden] overflow-hidden rounded-lg border border-white/90 bg-white shadow-[0_5px_14px_#0d579225] transition-shadow aria-selected:border-[#005eff] aria-selected:shadow-[0_0_0_2px_#005eff,0_5px_18px_#005eff35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005eff] md:size-14 lg:size-[clamp(56px,5.1vw,71px)] motion-reduce:transition-none">
        <TabVideo src={resolve(map.iconVideo)}/>
      </button>)}
    </div>
  </div>;
}
