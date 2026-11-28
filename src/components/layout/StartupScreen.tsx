"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function LoadingCycle({ home, waiting }: { home: boolean; waiting: boolean }) {
  const [phase, setPhase] = useState<"loading" | "revealing" | "done">("loading");
  const [percent, setPercent] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const skip = useRef<() => void>(() => {});
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.startupReady = "false";
    let disposed = false, revealed = false, fonts = false, mounted = false;
    let frame = 0, finishTimer = 0, shown = 0, target = 0, last = performance.now();
    const started = last;
    const images = new Map<HTMLImageElement, boolean>();
    const cleanups: (() => void)[] = [];
    const reveal = () => {
      if (revealed || disposed) return;
      revealed = true;
      root.dataset.startupReady = "true";
      window.dispatchEvent(new Event("sempa:startup-reveal"));
      setPhase("revealing");
      finishTimer = window.setTimeout(() => setPhase("done"), 350);
    };
    skip.current = reveal;
    const discoverImages = () => {
      document.querySelectorAll<HTMLImageElement>("main img").forEach(image => {
        const rect = image.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= document.documentElement.clientHeight || images.has(image)) return;
        images.set(image, false);
        const ready = () => { if (!disposed) images.set(image, true); };
        const loaded = () => { void image.decode().catch(() => {}).then(ready); };
        if (image.complete) loaded();
        else {
          image.addEventListener("load", loaded, { once: true });
          image.addEventListener("error", ready, { once: true });
          cleanups.push(() => { image.removeEventListener("load", loaded); image.removeEventListener("error", ready); });
        }
      });
    };
    void document.fonts.ready.then(() => { if (!disposed) fonts = true; });
    const slow = window.setTimeout(() => setCanSkip(true), 15000);
    const settle = window.setTimeout(() => { mounted = true; discoverImages(); }, 350);
    const observer = new MutationObserver(discoverImages);
    observer.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
    discoverImages();
    const animate = (time: number) => {
      if (disposed || revealed) return;
      const dt = Math.min(64, time - last); last = time;
      const imageReady = images.size ? [...images.values()].filter(Boolean).length / images.size : 1;
      const heroReady = !home || root.dataset.heroReady === "true";
      const modelProgress = Math.min(1, Number(root.dataset.heroProgress || 0) / 100);
      const ready = !waiting && mounted && fonts && imageReady === 1 && heroReady;
      const measured = waiting ? 5 : 10 + (fonts ? 15 : 0) + (mounted ? 10 : 0) + imageReady * 20 + (home ? (heroReady ? 40 : modelProgress * 35) : 40);
      target = Math.max(target, ready ? 100 : Math.min(95, measured));
      shown = Math.min(target, shown + Math.max(0.2, (target - shown) * 0.055) * dt / 16.667);
      setPercent(Math.floor(shown));
      if (ready && shown >= 99.9 && time - started > 650) { setPercent(100); finishTimer = window.setTimeout(reveal, 180); return; }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    const stop = (event: Event) => { if (!revealed) event.preventDefault(); };
    const key = (event: KeyboardEvent) => { if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) stop(event); };
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      disposed = true; cancelAnimationFrame(frame); clearTimeout(finishTimer); clearTimeout(slow); clearTimeout(settle);
      observer.disconnect(); cleanups.forEach(clean => clean());
      window.removeEventListener("wheel", stop); window.removeEventListener("touchmove", stop); window.removeEventListener("keydown", key);
    };
  }, [home, waiting]);
  if (phase === "done") return null;
  return <div data-startup-screen data-state={phase} aria-label="Site loading" className="fixed inset-0 z-[9999] flex touch-none flex-col items-center justify-center gap-7 bg-[#061824] text-white transition-opacity duration-300 motion-reduce:transition-none" style={{ opacity: phase === "revealing" ? 0 : 1, pointerEvents: phase === "revealing" ? "none" : "auto" }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/header/sempa-logo.png" width="178" height="48" alt="SEMPA" className="h-auto w-[178px] brightness-0 invert" />
    <div role="progressbar" aria-label="Page loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="w-52 sm:w-64">
      <div className="mb-3 flex items-baseline justify-between text-[#9eb7d0]"><span className="text-[10px] tracking-[.16em]">LOADING</span><span className="text-2xl tabular-nums text-white">{percent}%</span></div>
      <div className="h-[2px] overflow-hidden rounded-full bg-white/15"><div className="h-full origin-left bg-linear-to-r from-[#4687b8] to-[#75bdff]" style={{ transform: `scaleX(${percent / 100})` }} /></div>
    </div>
    <span className="text-[10px] tracking-[.18em] text-white/60">PREPARING YOUR EXPERIENCE</span>
    {canSkip && <button onClick={() => skip.current()} className="rounded-full border border-white/25 px-4 py-2 text-xs text-white/75">Continue to site</button>}
  </div>;
}

function RouteLoading() {
  const pathname = usePathname();
  const query = useSearchParams();
  const route = pathname + (query.size ? `?${query.toString()}` : "");
  const [pending, setPending] = useState("");
  useEffect(() => {
    const clear = window.setTimeout(() => setPending(""), 0);
    return () => clearTimeout(clear);
  }, [route]);
  useEffect(() => {
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.download || (anchor.target && anchor.target !== "_self")) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || url.pathname + url.search === location.pathname + location.search) return;
      setPending(url.pathname + url.search);
    };
    document.addEventListener("click", navigate);
    return () => document.removeEventListener("click", navigate);
  }, []);
  const waiting = !!pending && pending !== route;
  return <LoadingCycle key={`${route}:${pending}`} home={pathname === "/"} waiting={waiting} />;
}

export default function StartupScreen() {
  return <Suspense fallback={<LoadingCycle home={false} waiting />}><RouteLoading /></Suspense>;
}
