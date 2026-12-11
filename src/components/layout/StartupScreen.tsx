"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSitePathname } from "@/components/routing/RoutingProvider";
import { STARTUP_SESSION_KEY } from "@/lib/startup-status";
import { gsap } from "gsap";
import styles from "./StartupScreen.module.css";

const WATER_START = 1.10;
const WATER_TRAVEL = 1.22;
const WAVE_AMPLITUDE = .068;
const CAPTION_WORDS = ["FLOW", "MOVE", "PERFORM", "FLOW"] as const;

/** A smooth water surface in normalized coordinates, shared by water and type. */
function fluidSurface(level: number, amplitude: number, time: number) {
  const height = (x: number) => level + amplitude * (
    Math.sin(x * 8.2 + time * 1.15) * .62 +
    Math.sin(x * 14 - time * .88) * .28 +
    Math.cos(x * 3.6 + time * .56) * .29 +
    Math.sin(x * 26 - time * 2.2) * .04
  );
  const slope = (x: number) => amplitude * (
    Math.cos(x * 8.2 + time * 1.15) * 8.2 * .62 +
    Math.cos(x * 14 - time * .88) * 14 * .28 -
    Math.sin(x * 3.6 + time * .56) * 3.6 * .29 +
    Math.cos(x * 26 - time * 2.2) * 26 * .04
  );
  const n = (value: number) => value.toFixed(5);
  const segments = 16;
  const step = 1.1 / segments;
  let edge = 'M-.05 ' + n(height(-.05));
  for (let i = 0; i < segments; i++) {
    const x = -.05 + step * i;
    const next = x + step;
    edge += 'C' + n(x + step / 3) + ' ' + n(height(x) + slope(x) * step / 3) + ' ' +
      n(next - step / 3) + ' ' + n(height(next) - slope(next) * step / 3) + ' ' + n(next) + ' ' + n(height(next));
  }
  // A narrow lens of water directly beneath the surface, rather than a
  // second, visibly separate wave. Its thickness stays responsive in SVG.
  const thickness = .012;
  let ribbon = edge + 'L1.05 ' + n(height(1.05) + thickness);
  for (let i = segments - 1; i >= 0; i--) {
    const x = -.05 + step * i;
    const next = x + step;
    ribbon += 'C' + n(next - step / 3) + ' ' + n(height(next) + thickness - slope(next) * step / 3) + ' ' +
      n(x + step / 3) + ' ' + n(height(x) + thickness + slope(x) * step / 3) + ' ' + n(x) + ' ' + n(height(x) + thickness);
  }
  return { edge, fill: edge + 'L1.05 1.1H-.05Z', ribbon: ribbon + 'Z' };
}

/** First-document introduction; client-side navigation never restarts it. */
export default function StartupScreen() {
  const pathname = useSitePathname();
  const initialPath = useRef(pathname);
  const hostRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const brandDryClipRef = useRef<SVGPathElement>(null);
  const brandWetClipRef = useRef<SVGPathElement>(null);
  const landingImageRef = useRef<HTMLImageElement>(null);
  const waterRef = useRef<SVGPathElement>(null);
  const tideRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const depthClipRef = useRef<SVGPathElement>(null);
  const meniscusRef = useRef<SVGPathElement>(null);
  const lightRef = useRef<SVGGElement>(null);
  const fluidId = 'startup-fluid-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [phase, setPhase] = useState<"loading" | "revealing" | "done">("loading");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const root = document.documentElement;
    if (root.dataset.startupComplete === "true") {
      setPhase("done");
      return;
    }
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const started = performance.now();
    let revealTimeline: gsap.core.Timeline | null = null;
    let filmTimeline: gsap.core.Timeline | null = null;
    const timers: number[] = [];
    let disposed = false;
    let revealing = false;
    let finished = false;
    let frame = 0;
    let fontsReady = !document.fonts || document.fonts.status === "loaded";
    let forceReady = false;
    let completionStarted = -1;
    let completionFrom = 0;
    let value = 0;
    let lastInteger = 0;
    let readyAnnounced = false;
    let waveAmplitude = WAVE_AMPLITUDE;
    let releaseListeners = () => {};
    const measure = () => {
      if (disposed || finished) return;
      const bounds = host.getBoundingClientRect();
      const logo = brandRef.current?.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !logo) return;
      waveAmplitude = Math.min(WAVE_AMPLITUDE, bounds.width / bounds.height * .11);
      const brandBounds = [(logo.x - bounds.x) / bounds.width, (logo.y - bounds.y) / bounds.height, logo.width / bounds.width, logo.height / bounds.height];
      const [x, y, width, height] = brandBounds;
      const matrix = 'matrix(' + 1 / width + ' 0 0 ' + 1 / height + ' ' + -x / width + ' ' + -y / height + ')';
      brandDryClipRef.current?.setAttribute('transform', matrix);
      brandWetClipRef.current?.setAttribute('transform', matrix);
    };
    const sizing = new ResizeObserver(measure);
    sizing.observe(host);
    if (brandRef.current) sizing.observe(brandRef.current);

    // Restrict keyboard focus without changing the header's page geometry.
    const siblings = Array.from(document.body.children)
      .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== host && !["SCRIPT", "STYLE", "LINK", "NEXTJS-PORTAL"].includes(element.tagName))
      .map(element => ({ element, inert: element.inert }));
    siblings.forEach(({ element }) => { element.inert = true; });
    root.dataset.startupLogo = "in-flight";

    const restorePage = () => {
      delete root.dataset.startupLogo;
      siblings.forEach(({ element, inert }) => { element.inert = inert; });
    };
    const announceReady = () => {
      if (readyAnnounced) return;
      readyAnnounced = true;
      root.dataset.startupReady = "true";
      window.dispatchEvent(new Event("sempa:startup-reveal"));
    };
    const finish = () => {
      if (disposed || finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      revealTimeline?.progress(1, true).kill();
      filmTimeline?.progress(1, true).kill();
      sizing.disconnect();
      releaseListeners();
      restorePage();
      announceReady();
      root.dataset.startupComplete = "true";
      try { sessionStorage.setItem(STARTUP_SESSION_KEY, "true"); } catch { /* Storage can be disabled. */ }
      window.dispatchEvent(new Event("sempa:startup-complete"));
      setPhase("done");
    };
    const animate = (element: Element, keyframes: gsap.TweenVars[], options: { duration: number; delay?: number; easing?: string; film?: boolean }) => {
      const timeline = options.film ? filmTimeline : revealTimeline;
      timeline?.fromTo(element, keyframes[0], {
        ...keyframes[keyframes.length - 1],
        duration: options.duration / 1000,
        ease: options.easing === "ease-in" ? "power2.in" : options.easing ? "power3.inOut" : "power1.inOut",
        overwrite: "auto",
      }, (options.delay ?? 0) / 1000);
    };
    const reveal = () => {
      if (disposed || revealing) return;
      revealing = true;
      revealTimeline = gsap.timeline({ paused: true });
      filmTimeline = gsap.timeline({ paused: true });
      setPhase("revealing");
      // Find the visible responsive logo instead of hardcoding a destination.
      const target = Array.from(document.querySelectorAll<HTMLElement>(".site-header__desktop-logo, .site-header__mobile-logo"))
        .find(element => element.getBoundingClientRect().width > 0);
      const brand = brandRef.current;
      const backdrop = host.querySelector(`.${styles.backdrop}`);
      const veil = host.querySelector(`.${styles.heroVeil}`);
      const content = host.querySelector(`.${styles.content}`);
      const header = document.querySelector<HTMLElement>(".site-header");
      const reduced = preference.matches;
      const duration = reduced ? 160 : 2100;
      const logoDuration = reduced ? 160 : 1250;
      const easing = "cubic-bezier(0.76, 0, 0.24, 1)";
      if (target && brand && !reduced) {
        const from = brand.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        const variant = header?.dataset.headerScrolled === "true" ? "blue" : header?.dataset.headerVariant;
        const logo = variant === "blue" ? "blue" : variant === "gray" || variant === "green" ? "gray" : "white";
        const targetImage = target.querySelector<HTMLImageElement>(header?.dataset.headerScrolled === "true" ? ".site-header__scrolled-logo" : ".site-header__original-logo img");
        const animatedBrand = target.querySelector("[data-header-brand-video], [data-header-brand-green]");
        if (landingImageRef.current) landingImageRef.current.src = (!animatedBrand && targetImage?.currentSrc) || `/header/sempa-${logo}.png`;
        animate(brand, [
          { transform: "translate3d(0, 0, 0) scale(1, 1)" },
          { transform: `translate3d(${to.left - from.left}px, ${to.top - from.top}px, 0) scale(${to.width / from.width}, ${to.height / from.height})` },
        ], { duration: logoDuration, easing });
        if (landingImageRef.current) animate(landingImageRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 500 });
        const blueBrand = brand.querySelector(`.${styles.brandBlue}`);
        if (blueBrand) animate(blueBrand, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 500 });
        const wetBrand = brand.querySelector(`.${styles.brandWet}`);
        if (wetBrand) animate(wetBrand, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 500 });
      } else if (brand) {
        animate(brand, [{ opacity: 1 }, { opacity: 0 }], { duration });
      }
      if (content) animate(content, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: reduced ? "none" : "translateY(-30px)" }], { duration: reduced ? 120 : 450, easing: "ease-in" });
      // Start the unchanged 1.9s hero assembly beneath a dissolving water film.
      // The veil reveals its movement gradually instead of exposing a hard cut.
      if (backdrop) animate(backdrop, [{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 160 : 1800, delay: reduced ? 0 : 100, film: true,
      });
      if (veil) animate(veil,
        [{ opacity: 1, backdropFilter: reduced ? 'blur(0px)' : 'blur(8px)' }, { opacity: 0, backdropFilter: 'blur(0px)' }],
        { duration, film: true });
      // Use elapsed wall time so the hero's shader compilation cannot stretch
      // this sequence through GSAP's shared ticker lag smoothing.
      const flightStarted = performance.now();
      const paintReveal = (now: number) => {
        if (disposed || finished) return;
        const elapsed = (now - flightStarted) / 1000;
        if (elapsed >= (reduced ? 0 : .24)) announceReady();
        revealTimeline?.time(elapsed, true);
        const assembly = initialPath.current === "/" && !location.hash && root.dataset.heroReady === "true"
          ? root.dataset.heroAssemblyProgress : undefined;
        // Follow the rendered pump on slower GPUs as well. A bounded final
        // dissolve still releases the page if WebGL stops producing frames.
        const filmProgress = reduced || assembly === undefined
          ? Math.min(1, elapsed / (duration / 1000))
          : Math.max(Number(assembly), Math.min(1, Math.max(0, (elapsed - 3.2) / .9)));
        filmTimeline?.progress(filmProgress, true);
        if (elapsed >= duration / 1000 && filmProgress >= 1) finish();
        else frame = requestAnimationFrame(paintReveal);
      };
      frame = requestAnimationFrame(paintReveal);
      // Also complete in background tabs, where animation frames may pause.
      timers.push(window.setTimeout(finish, duration + 3000));
    };
    const ready = () => fontsReady && (initialPath.current !== "/" || root.dataset.heroReady === "true" || window.scrollY > window.innerHeight * 1.5);
    const tick = (now: number) => {
      if (disposed || revealing) return;
      const elapsed = now - started;
      const reduced = preference.matches;
      if (completionStarted < 0 && (forceReady || (ready() && elapsed >= (reduced ? 0 : 2200)))) {
        completionStarted = now;
        completionFrom = value;
      }
      if (completionStarted >= 0) {
        const t = Math.min(1, (now - completionStarted) / (reduced ? 1 : 500));
        value = completionFrom + (100 - completionFrom) * (1 - Math.pow(1 - t, 3));
      } else {
        // Keep the waterline in view while the hero prepares. Readiness fills
        // the remaining fifth instead of leaving a flat blue screen waiting.
        value = Math.max(value, 80 * (1 - Math.exp(-elapsed / 1100)));
      }
      const integer = Math.floor(value);
      if (integer !== lastInteger) { lastInteger = integer; setProgress(integer); }
      // Water keeps its continuous movement between integer counter updates.
      const time = reduced ? 0 : elapsed / 1000;
      const level = WATER_START - (value / 100) * WATER_TRAVEL;
      const amplitude = reduced ? .012 : waveAmplitude;
      const water = fluidSurface(level, amplitude, time);
      const tide = fluidSurface(level - .007, amplitude * .96, time + .18);
      waterRef.current?.setAttribute('d', water.fill);
      clipRef.current?.setAttribute('d', water.fill);
      brandWetClipRef.current?.setAttribute('d', water.fill);
      brandDryClipRef.current?.setAttribute('d', 'M0 0H1V1H0Z' + water.fill);
      depthClipRef.current?.setAttribute('d', water.fill);
      meniscusRef.current?.setAttribute('d', water.ribbon);
      tideRef.current?.setAttribute('d', tide.fill);
      lightRef.current?.setAttribute('transform', `translate(${Math.sin(time * .32) * .025} ${level + .018})`);
      host.style.setProperty('--refract-x', `${Math.sin(time * .82) * 1.8}px`);
      host.style.setProperty('--refract-y', `${Math.cos(time * .6) * .65}px`);

      if (value >= 100) timers.push(window.setTimeout(reveal, reduced ? 0 : 180));
      else frame = requestAnimationFrame(tick);
    };
    const stopScroll = (event: Event) => { if (!finished) event.preventDefault(); };
    const stopKeys = (event: KeyboardEvent) => {
      if (finished) return;
      if (event.key === "Escape") forceReady = true;
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) event.preventDefault();
    };
    // If the viewport changes during the flight, hand off to the responsive
    // header immediately rather than keeping an obsolete landing position.
    const onResize = () => { if (revealing) finish(); };
    const onPreference = () => { if (revealing && preference.matches) finish(); };
    timers.push(window.setTimeout(() => { fontsReady = true; }, 2000));
    timers.push(window.setTimeout(() => { forceReady = true; }, 7500));
    timers.push(window.setTimeout(finish, 11500));
    void document.fonts?.ready.then(() => { if (!disposed) fontsReady = true; });
    window.addEventListener("wheel", stopScroll, { passive: false, capture: true });
    window.addEventListener("touchmove", stopScroll, { passive: false, capture: true });
    window.addEventListener("keydown", stopKeys, true);
    window.addEventListener("resize", onResize);
    preference.addEventListener("change", onPreference);
    releaseListeners = () => {
      window.removeEventListener("wheel", stopScroll, true);
      window.removeEventListener("touchmove", stopScroll, true);
      window.removeEventListener("keydown", stopKeys, true);
      window.removeEventListener("resize", onResize);
      preference.removeEventListener("change", onPreference);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      revealTimeline?.kill();
      filmTimeline?.kill();
      sizing.disconnect();
      releaseListeners();
      restorePage();
    };
  }, []);

  if (phase === "done") return null;

  const initialWater = fluidSurface(WATER_START, WAVE_AMPLITUDE, 0);
  const details = (immersed = false) => <>
    <div className={styles.topline}><span>PUMP TECHNOLOGIES</span><span>EST. 1972</span></div>
    <span className={styles.brandCaption} data-complete={progress === 100}>
      <span className={styles.captionAccessible}>ENGINEERED TO FLOW</span>
      <span className={styles.captionPhrase} aria-hidden="true">
        <span className={styles.captionPrefix}>ENGINEERED TO</span>
        <span className={styles.wordWindow}>
          <span className={styles.wordReel}>
            {CAPTION_WORDS.map((word, index) => <span key={index}>{word}</span>)}
          </span>
        </span>
      </span>
    </span>
    <div className={styles.footer}>
      <div className={styles.signature}>
        <span className={styles.signatureLabel}>A WORLD IN MOTION</span>
        <span>Life, in flow.</span>
      </div>
      <div className={styles.loading}>
        <div className={styles.loadingStatus}>
          <span className={styles.counterLabel}><i className={styles.loadingOrbit} aria-hidden="true" />{progress === 100 ? 'IN FLOW' : 'LOADING'}</span>
          <span className={styles.loadingHint}>{progress === 100 ? 'YOUR EXPERIENCE IS READY' : 'PREPARING YOUR EXPERIENCE'}</span>
        </div>
        <div className={styles.counter} {...(!immersed ? {
          role: 'progressbar', 'aria-label': 'Preparing your experience',
          'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': progress,
          'aria-valuetext': progress + '%',
        } : {})}>
          <span className={styles.digits}>{String(progress).padStart(3, '0')}</span><span className={styles.percent}>%</span>
        </div>
      </div>
    </div>
  </>;
  return (
    <div ref={hostRef} data-startup-screen data-state={phase} data-lenis-prevent className={styles.screen} aria-label="Sempa introduction">
      <div className={styles.heroVeil} />
      <div className={styles.backdrop}>
        <svg className={styles.water} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={fluidId + '-color'} x1="0" y1="0" x2=".3" y2="1">
              <stop stopColor="#297d9e" /><stop offset=".17" stopColor="#155f88" />
              <stop offset=".6" stopColor="#0b3d67" /><stop offset="1" stopColor="#06233f" />
            </linearGradient>
            <linearGradient id={fluidId + '-meniscus'} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#d1f4f9" stopOpacity=".38" /><stop offset=".45" stopColor="#9cd9e9" stopOpacity=".12" />
              <stop offset="1" stopColor="#073859" stopOpacity=".08" />
            </linearGradient>
            <radialGradient id={fluidId + '-bloom'}>
              <stop stopColor="#9edeea" stopOpacity=".22" /><stop offset=".6" stopColor="#62b5d2" stopOpacity=".07" />
              <stop offset="1" stopColor="#62b5d2" stopOpacity="0" />
            </radialGradient>
            <clipPath id={fluidId + '-clip'} clipPathUnits="objectBoundingBox">
              <path ref={clipRef} d={initialWater.fill} />
            </clipPath>
            <clipPath id={fluidId + '-depth'} clipPathUnits="userSpaceOnUse">
              <path ref={depthClipRef} d={initialWater.fill} />
            </clipPath>
            <clipPath id={fluidId + '-brand-dry'} clipPathUnits="objectBoundingBox">
              <path ref={brandDryClipRef} d={'M0 0H1V1H0Z' + initialWater.fill} clipRule="evenodd" />
            </clipPath>
            <clipPath id={fluidId + '-brand-wet'} clipPathUnits="objectBoundingBox">
              <path ref={brandWetClipRef} d={initialWater.fill} />
            </clipPath>
          </defs>
          <path ref={tideRef} d={initialWater.fill} fill="#7ab4c5" opacity=".24" />
          <path ref={waterRef} d={initialWater.fill} fill={'url(#' + fluidId + '-color)'} />
          <g clipPath={'url(#' + fluidId + '-depth)'}>
            <g ref={lightRef} transform="translate(0 1.078)">
              <ellipse cx=".3" cy=".03" rx=".65" ry=".5" fill={'url(#' + fluidId + '-bloom)'} />
            </g>
          </g>
          <path ref={meniscusRef} d={initialWater.ribbon} fill={'url(#' + fluidId + '-meniscus)'} />
        </svg>
        <div className={styles.suspendedLight} style={{ clipPath: 'url(#' + fluidId + '-clip)' }} aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i />
        </div>
        <div className={styles.filmGrain} aria-hidden="true" />
      </div>
      <div ref={brandRef} className={styles.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/header/sempa-white.png" width="684" height="184" alt="Sempa" className={styles.brandBlue} fetchPriority="high" style={{ clipPath: phase === "loading" ? "url(#" + fluidId + "-brand-dry)" : "none" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/header/sempa-white.png" width="684" height="184" alt="" aria-hidden="true" className={styles.brandWet} style={{ clipPath: phase === "loading" ? "url(#" + fluidId + "-brand-wet)" : "none" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={landingImageRef} src="/header/sempa-white.png" width="684" height="184" alt="" aria-hidden="true" className={styles.brandLanding} />
        <span className={styles.brandShine} aria-hidden="true" />
      </div>
      <div className={styles.content}>
        {details()}
        <div className={styles.immersed} style={{ clipPath: 'url(#' + fluidId + '-clip)' }} aria-hidden="true">
          {details(true)}
        </div>
      </div>
    </div>
  );
}
