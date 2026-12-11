"use client";

import {isVideo} from "@/lib/content/about-us";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const FactoryScene = dynamic(() => import("./FactoryScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

type FactoryViewerProps={showInteractionHint?:boolean;src?:string;poster?:string;hint?:string;loadingText?:string;errorText?:string;label?:string};
export default function FactoryViewer(props:FactoryViewerProps){return <FactoryMedia key={props.src??"default"} {...props}/>;}
function FactoryMedia({showInteractionHint=true,src="/sustainability/fabrika.glb",poster="/sustainability/ges.webp",hint="360° · Drag to rotate",loadingText="Loading 3D factory…",errorText="Media could not be loaded.",label="Interactive SEMPA factory model. Drag to rotate, or use the left and right arrow keys."}:FactoryViewerProps) {
  const root = useRef<HTMLDivElement>(null);
  const videoRef=useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let visible = false;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setActive(visible && !document.hidden); setReduced(preference.matches); };
    const warm = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setNear(true); warm.disconnect(); }
    }, { rootMargin: "500px" });
    const observer = new IntersectionObserver(entries => { visible = entries.some(entry => entry.isIntersecting); sync(); });
    warm.observe(element);
    observer.observe(element);
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => { warm.disconnect(); observer.disconnect(); preference.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); };
  }, []);

  const video=isVideo(src);
  useEffect(()=>{const element=videoRef.current;if(!element)return;if(active&&!reduced&&ready)element.play().catch(()=>{});else if(!active)element.pause();},[active,reduced,ready]);
  return <div ref={root} data-factory-media={video?"video":"model"} data-factory-viewer data-auto-rotate={!video && active && !reduced && ready && !failed} data-model-ready={!video && ready && !failed} data-model-state={failed ? "fallback" : ready ? "ready" : near ? "loading" : "idle"} aria-busy={near && !ready && !failed} className="relative size-full">
    <Image src={poster} alt="SEMPA solar-roof factory" fill sizes="(min-width:1280px) 60vw, 100vw" className={`pointer-events-none object-contain transition-opacity duration-700 motion-reduce:transition-none ${ready && !failed ? "opacity-0" : "opacity-100"}`} />
    {video&&near&&!failed&&<video ref={videoRef} src={src} poster={poster} controls autoPlay={!reduced} muted loop playsInline preload="metadata" aria-label={label} onLoadedData={onReady} onError={onError} className="absolute inset-0 size-full object-contain"/>}
    {!video&&near && !failed && <div className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-0"}`}>
      <SceneBoundary onError={onError}><FactoryScene src={src} label={label} active={active} reduced={reduced} onReady={onReady} /></SceneBoundary>
    </div>}
    {!video&&showInteractionHint && ready && !failed && <span aria-hidden="true" className="pointer-events-none absolute bottom-[8%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/70 bg-white/50 px-3 py-1.5 text-[10px] text-[#0d5792] backdrop-blur-md md:text-xs">{hint}</span>}
    {showInteractionHint && near && !ready && !failed && <span role="status" className="absolute bottom-[8%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/65 px-3 py-1.5 text-[10px] text-[#0d5792]">{loadingText}</span>}
    {failed&&<span role="status" className="absolute bottom-[8%] left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-3 py-1.5 text-center text-xs text-[#0d5792]">{errorText}</span>}
  </div>;
}
