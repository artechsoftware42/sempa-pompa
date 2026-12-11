"use client";

import ApplyButton from "@/components/ui/ApplyButton";



import Image from "next/image";
import { Suspense,useEffect,useRef,useState, type CSSProperties } from "react";
import {SempaGlobalData,useSempaGlobal} from "./SempaGlobalData";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";

// Match the directional scroll reveals used on AboutUsPage.
// Only opacity and transforms are animated; absolute layout stays untouched.
const revealVariants: Variants = {
  hidden: ({
    direction = "up",
    reduced = false,
  }: {
    direction?: "up" | "left" | "right";
    reduced?: boolean;
  }) => ({
    opacity: reduced ? 1 : 0,
    x: reduced
      ? 0
      : direction === "left"
        ? -34
        : direction === "right"
          ? 34
          : 0,
    y: reduced ? 0 : direction === "up" ? 34 : 0,
  }),
  visible: { opacity: 1, x: 0, y: 0 },
};

function reveal(
  direction: "up" | "left" | "right" = "up",
  delay = 0,
  reduced = false,
) {
  return {
    variants: revealVariants,
    custom: { direction, reduced },
    initial: "hidden" as const,
    whileInView: "visible" as const,
    viewport: { once: false, amount: 0.38, margin: "0px 0px -14% 0px" },
    transition: {
      duration: reduced ? 0 : 0.65,
      delay: reduced ? 0 : delay,
      ease: [0.25, 0.85, 0.3, 1] as [number, number, number, number],
    },
  };
}

const px = (value: number) => `calc(${value} * var(--sempa-global-unit))`;

/* COMPONENT DIMENSIONS */

const COMPONENT = {
  width: px(1201),
  height: px(549),
};

/* TYPOGRAPHY */

const headingFont: CSSProperties = {
  fontFamily: "var(--font-sf-pro), sans-serif",
  fontWeight: 650,
  fontVariationSettings: '"wght" 650, "wdth" 125',
  fontOpticalSizing: "auto",
};

const statisticFont: CSSProperties = {
  fontFamily: "var(--font-sf-pro), sans-serif",
  fontWeight: 270,
  fontVariationSettings: '"wght" 270, "wdth" 125',
  fontOpticalSizing: "auto",
};

const expandedRegular: CSSProperties = {
  fontFamily: "var(--font-sf-pro), sans-serif",
  fontWeight: 410,
  fontVariationSettings: '"wght" 410, "wdth" 125',
  fontOpticalSizing: "auto",
};

/* WORLD VIDEO */

const WORLD = {
  left: px(240),
  top: px(250),
  size: px(202.77),
  rotation: 4.96,
};

/* EXPORT COUNTRIES CARD */

const EXPORT_CARD = {
  left: px(0),
  top: px(354),
  width: px(331),
  height: px(129),
  radius: px(30),
  border: px(0.5),
  padding: px(28),
};

/* CENTER LINE */

const CENTER_LINE = {
  left: px(561),
  top: 0,
  height: px(549),
  thickness: px(2),
  color: "#9EB7D0",
};

/* FORKLIFT */

const FORKLIFT = {
  left: px(668),
  top: px(29),
  width: px(510),
  height: px(325),
};

/* EXPORT RATE CARD */

const EXPORT_RATE_CARD = {
  left: px(668),
  top: px(29),
  width: px(248),
  height: px(143),
  radius: px(30),
  border: px(0.5),
  padding: px(28),
  blur: 15,
};

/* JOIN SEMPA GLOBAL CARD */

const JOIN_CARD = {
  left: px(758),
  top: px(288),
  width: px(379),
  height: px(197),
  radius: px(30),
  border: px(0.5),
  padding: px(28),
  gap: px(24),
  blur: 15,
};

/* NEW: RIGHT STATISTIC — 68% */

const EXPORT_PERCENTAGE = {
  left: px(948),
  top: px(196),
  width: px(253),
  height: px(100),
  fontSize: px(100),
  color: "#4687B8",
};

/* SHARED GLASS STYLES */

function glassStyle(
  radius: string,
  border: string,
  blur: number,
): CSSProperties {
  return {
    boxSizing: "border-box",
    borderRadius: radius,
    border: `${border} solid #9EB7D0`,
    backgroundColor: "rgba(255,255,255,0.10)",
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
  };
}

/* EXPORT COUNTRIES CONTENT */

function ExportCountriesContent() {
  const content=useSempaGlobal();
  return (
    <div className="relative w-full min-w-0">
      <h3
        className="m-0 [overflow-wrap:anywhere] text-[#1D2049]"
        style={{
          ...expandedRegular,
          width: "100%",
          minHeight: px(50),
          fontSize: px(25),
          lineHeight: 1,
          letterSpacing: 0,
        }}
      >
        <span className="block whitespace-normal">{content.countries.titleLine1}</span>
        <span className="block whitespace-normal">{content.countries.titleLine2}</span>
      </h3>

      <p
        className="m-0 [overflow-wrap:anywhere] text-[#0D5792]"
        style={{
          ...expandedRegular,
          marginTop: px(15),
          width: "100%",
          maxWidth: px(248),
          minHeight: px(24),
          fontSize: px(12),
          lineHeight: 1,
          letterSpacing: 0,
        }}
      >
        {content.countries.description}
      </p>
    </div>
  );
}

/* EXPORT RATE CONTENT */

function ExportRateContent() {
  const content=useSempaGlobal();
  return (
    <div className="relative w-full min-w-0">
      <h3
        className="m-0 [overflow-wrap:anywhere] text-[#1D2049]"
        style={{
          ...expandedRegular,
          width: "100%",
          minHeight: px(50),
          fontSize: px(25),
          lineHeight: 1,
          letterSpacing: 0,
        }}
      >
        <span className="block whitespace-normal">{content.rate.titleLine1}</span>
        <span className="block whitespace-normal">{content.rate.titleLine2}</span>
      </h3>

      <p
        className="m-0 [overflow-wrap:anywhere] text-[#27272A]"
        style={{
          ...expandedRegular,
          marginLeft: px(0.5),
          marginTop: px(15.5),
          width: "100%",
          maxWidth: px(191),
          minHeight: px(24),
          fontSize: px(12),
          lineHeight: 1,
          letterSpacing: 0,
        }}
      >
        {content.rate.description}
      </p>
    </div>
  );
}

/* EXPORT RATE GLASS CARD */

function ExportRateCard({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.div
      {...reveal("right", 0.32, reducedMotion)}
      data-global-growing-card
      className="absolute z-[15]"
      style={{
        left: EXPORT_RATE_CARD.left,
        top: EXPORT_RATE_CARD.top,
        width: EXPORT_RATE_CARD.width,
        minHeight: EXPORT_RATE_CARD.height,
        height: "auto",
        padding: EXPORT_RATE_CARD.padding,
        ...glassStyle(
          EXPORT_RATE_CARD.radius,
          EXPORT_RATE_CARD.border,
          EXPORT_RATE_CARD.blur,
        ),
      }}
    >
      <ExportRateContent />
    </motion.div>
  );
}

/* JOIN SEMPA GLOBAL CONTENT */

function JoinSempaGlobalContent({ applyHref }: { applyHref: string }) {
  const content=useSempaGlobal();
  return (
    <div className="relative w-full min-w-0">
      <h3
        className="m-0 [overflow-wrap:anywhere] text-[#1D2049]"
        style={{
          ...expandedRegular,
          width: "100%",
          minHeight: px(25),
          fontSize: px(25),
          lineHeight: 1,
          letterSpacing: 0,
        }}
      >
        {content.join.title}
      </h3>

      <p
        className="m-0 [overflow-wrap:anywhere] text-[#0D5792]"
        style={{
          ...expandedRegular,
          marginTop: px(24),
          width: "100%",
          maxWidth: px(328),
          minHeight: px(36),
          fontSize: px(12),
          lineHeight: 1,
          letterSpacing: 0,
        }}
      >
        {content.join.description}
      </p>

      <div
        className="relative pointer-events-auto"
        style={{
          marginTop: px(24),
        }}
      >
        <ApplyButton label={content.join.button.text} href={applyHref} aria-label={content.join.title} width={px(117)} height={px(43)} fontSize={px(15)} />
      </div>
    </div>
  );
}

/* JOIN SEMPA GLOBAL CARD */

function JoinSempaGlobalCard({ applyHref, reducedMotion }: { applyHref: string; reducedMotion: boolean }) {
  return (
    <motion.div
      {...reveal("right", 0.52, reducedMotion)}
      data-global-growing-card
      className="absolute z-30"
      style={{
        left: JOIN_CARD.left,
        top: JOIN_CARD.top,
        width: JOIN_CARD.width,
        minHeight: JOIN_CARD.height,
        height: "auto",
        padding: JOIN_CARD.padding,
        ...glassStyle(JOIN_CARD.radius, JOIN_CARD.border, JOIN_CARD.blur),
      }}
    >
      <JoinSempaGlobalContent applyHref={applyHref} />
    </motion.div>
  );
}

/* FORKLIFT IMAGE */

function ForkliftImage({ reducedMotion }: { reducedMotion: boolean }) {
  const content=useSempaGlobal();
  return (
    <motion.div
      {...reveal("right", 0.18, reducedMotion)}
      className="pointer-events-none absolute z-20"
      style={{
        left: FORKLIFT.left,
        top: FORKLIFT.top,
        width: FORKLIFT.width,
        height: FORKLIFT.height,
      }}
    >
      <Image
        src={content.images.forklift}
        alt="Sempa global forklift and shipping container"
        fill
        unoptimized
        sizes="680px"
        className="object-contain"
        style={{
          objectPosition: "center center",
          filter: "none",
        }}
      />
    </motion.div>
  );
}

/* NEW: 68% STATISTIC */

function ExportPercentage({ reducedMotion }: { reducedMotion: boolean }) {
  const content=useSempaGlobal();
  return (
    <motion.div
      {...reveal("up", 0.42, reducedMotion)}
      aria-label={content.rate.value+" "+content.rate.titleLine1+" "+content.rate.titleLine2}
      className="pointer-events-none absolute z-[25] m-0 whitespace-nowrap"
      style={{
        ...statisticFont,
        left: EXPORT_PERCENTAGE.left,
        top: EXPORT_PERCENTAGE.top,
        width: EXPORT_PERCENTAGE.width,
        height: EXPORT_PERCENTAGE.height,
        fontSize: EXPORT_PERCENTAGE.fontSize,
        lineHeight: 1,
        letterSpacing: 0,
        color: EXPORT_PERCENTAGE.color,
      }}
    >
      {content.rate.value}
    </motion.div>
  );
}

/* MAIN COMPONENT */

function DesktopSempaGlobal({ applyHref }: { applyHref: string }) {
  const content=useSempaGlobal();
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef=useRef<HTMLHeadingElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [cardBottom, setCardBottom] = useState(0);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-global-growing-card]"));
    const measure = () => {
      const bottom = Math.max(0, ...cards.map(card => card.offsetTop + card.offsetHeight));
      setCardBottom(previous => previous === bottom ? previous : bottom);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    cards.forEach(card => observer.observe(card));
    measure();
    return () => observer.disconnect();
  }, []);
  const [headingExtra,setHeadingExtra]=useState(0);
  useEffect(()=>{
    const heading=headingRef.current;if(!heading)return;
    const observer=new ResizeObserver(()=>{
      const unit=parseFloat(getComputedStyle(heading).fontSize)/30;
      if(!unit)return;
      const extra=Math.max(0,heading.getBoundingClientRect().height/unit-90);
      setHeadingExtra(previous=>Math.abs(previous-extra)>0.25?extra:previous);
    });
    observer.observe(heading);return()=>observer.disconnect();
  },[]);
  const sectionVisible = useInView(sectionRef, { once: false, amount: 0.25 });
  return (
    <section
      ref={sectionRef}
      className="relative hidden min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#E0EFF9] py-16 lg:flex"
    >
      <div
        ref={stageRef}
        className="relative shrink-0"
        style={{
          width: COMPONENT.width,
          height: `max(calc(${COMPONENT.height} + ${px(headingExtra)}), ${cardBottom}px)`,
          maxWidth: "calc(100% - 48px)",
        }}
      >
        {/* MAIN HEADING */}
        <motion.h2
          ref={headingRef}
          {...reveal("left", 0, reducedMotion)}
          className="absolute z-10 m-0 overflow-visible bg-[linear-gradient(180deg,#005EFF_0%,#001EA2_100%)] bg-clip-text text-transparent"
          style={{
            ...headingFont,
            left: px(1),
            top: px(23),
            width: `calc(${CENTER_LINE.left} - ${px(32)})`,
            paddingInlineEnd: "0.18em",
            height: "auto",
            paddingBottom: px(5),
            fontSize: px(30),
            lineHeight: 1.12,
            letterSpacing: 0,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          <span className="block whitespace-normal [overflow-wrap:anywhere]">{content.heading.title}</span>
          <span className="block whitespace-normal [overflow-wrap:anywhere]">{content.heading.subtitle}</span>
        </motion.h2>

        {/* LEFT STATISTIC */}
        <motion.div
          {...reveal("up", 0.14, reducedMotion)}
          className="pointer-events-none absolute z-10 m-0 whitespace-nowrap text-[#4687B8]"
          style={{
            ...statisticFont,
            left: px(180),
            top: px(196+headingExtra),
            width: px(280),
            height: "auto",
            minHeight: px(100),
            fontSize: px(100),
            lineHeight: 1,
            letterSpacing: 0,
          }}
        >
          {content.countries.value}
        </motion.div>

        {/* CENTER VERTICAL LINE */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute z-[5]"
          initial={reducedMotion ? false : { opacity: 0, scaleY: 0 }}
          animate={reducedMotion || sectionVisible ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0 }}
          transition={{ duration: reducedMotion ? 0 : 1.1, delay: reducedMotion ? 0 : 0.2, ease: [0.25, 0.85, 0.3, 1] }}
          style={{
            transformOrigin: "center top",
            left: CENTER_LINE.left,
            top: CENTER_LINE.top,
            width: 0,
            height: "100%",
            borderLeft: `${CENTER_LINE.thickness} solid ${CENTER_LINE.color}`,
          }}
        />

        {/* WORLD VIDEO */}
        <div
          className="pointer-events-none absolute z-20"
          style={{
            left: WORLD.left,
            top: `calc(${WORLD.top} + ${px(headingExtra)})`,
            width: WORLD.size,
            height: WORLD.size,
            transform: `rotate(${WORLD.rotation}deg)`,
            transformOrigin: "center center",
          }}
        >
          <motion.div
            {...reveal("left", 0.24, reducedMotion)}
            className="absolute inset-0 overflow-hidden"
            style={{
              WebkitMaskImage:
                "radial-gradient(circle at center, black 0%, black 65.5%, transparent 49%)",
              maskImage:
                "radial-gradient(circle at center, black 0%, black 65.5%, transparent 49%)",
            }}
          >
            <video
              autoPlay
              muted
              loop
              playsInline
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              preload="auto"
              aria-hidden="true"
              className="pointer-events-none block h-full w-full object-cover"
              style={{
                transform: "scale(1.06)",
                transformOrigin: "center center",
                objectPosition: "center center",
              }}
            >
              <source src={content.videos.world.src} />
            </video>
          </motion.div>
        </div>

        {/* EXPORT COUNTRIES CARD */}
        <motion.div
          {...reveal("left", 0.36, reducedMotion)}
          data-global-growing-card
          className="absolute z-30"
          style={{
            left: EXPORT_CARD.left,
            top: `calc(${EXPORT_CARD.top} + ${px(headingExtra)})`,
            width: EXPORT_CARD.width,
            minHeight: EXPORT_CARD.height,
            height: "auto",
            padding: EXPORT_CARD.padding,
            ...glassStyle(EXPORT_CARD.radius, EXPORT_CARD.border, 15),
          }}
        >
          <ExportCountriesContent />
        </motion.div>

        {/* EXPORT RATE CARD */}
        <ExportRateCard reducedMotion={reducedMotion} />

        {/* FORKLIFT */}
        <ForkliftImage reducedMotion={reducedMotion} />

        {/* NEW: 68% */}
        <ExportPercentage reducedMotion={reducedMotion} />

        {/* JOIN CARD IN FRONT OF FORKLIFT */}
        <JoinSempaGlobalCard applyHref={applyHref} reducedMotion={reducedMotion} />
      </div>
    </section>
  );
}

function MobileGlobal({ applyHref }: { applyHref: string }) {
  const content=useSempaGlobal();
  return (
    <section
      className="relative isolate overflow-hidden bg-linear-to-r from-[#e2f2ff] via-[#cce5ff] to-[#f7fbff] px-2 pb-24 pt-8 lg:hidden"
    >
      <div className="mx-auto max-w-[700px]">
        <h2 className="max-w-full pr-[0.18em] text-[clamp(28px,7.4vw,46px)] leading-[1.02] font-semibold tracking-[-.05em] text-[#005eff] [overflow-wrap:anywhere]">
          {content.heading.title}
          <br />
          {content.heading.subtitle}
        </h2>
        <div className="relative mx-auto mt-20 min-h-[330px] w-full max-w-[480px] pt-[180px] md:mt-14 md:min-h-[430px] md:pt-[280px] flex flex-col">
          <span className="absolute left-0 top-0 text-[clamp(100px,30vw,175px)] leading-none tracking-[-.08em] text-[#4687b8]">
            {content.countries.value}
          </span>
          <div className="absolute left-1/2 top-14 size-[220px] -translate-x-1/2 overflow-hidden rounded-full [mask-image:radial-gradient(circle_closest-side,black_92%,transparent_96%)] md:top-20 md:size-[290px]">
            <video
              autoPlay
              muted
              loop
              playsInline
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              src={content.videos.world.src}
              aria-hidden="true"
              className="pointer-events-none size-full scale-[1.12] object-cover"
            />
          </div>
          <div className="relative mt-auto rounded-[28px] border border-[#9eb7d070] bg-white/25 p-6 backdrop-blur-lg">
            <h3 className="text-[28px] leading-none [overflow-wrap:anywhere] text-[#1d2049]">
              {content.countries.titleLine1}
              <br />
              {content.countries.titleLine2}
            </h3>
            <p className="mt-3 max-w-xs text-sm [overflow-wrap:anywhere] leading-[1.12] text-[#0d5792]">
              {content.countries.description}
            </p>
          </div>
        </div>
        <hr className="my-12 border-[#9eb7d0]" />
        <div className="mx-auto w-3/4 rounded-[28px] border border-[#9eb7d070] bg-white/20 p-6">
          <h3 className="text-[28px] leading-none [overflow-wrap:anywhere] text-[#1d2049]">
            {content.rate.titleLine1}
            <br />
            {content.rate.titleLine2}
          </h3>
          <p className="mt-3 text-sm [overflow-wrap:anywhere] leading-tight text-[#27272a]">
            {content.rate.description}
          </p>
        </div>
        <div className="relative mx-auto mb-8 mt-4 h-[300px] max-w-[510px] md:h-[360px]">
          <span className="absolute bottom-0 right-0 text-[clamp(105px,31vw,180px)] leading-none tracking-[-.09em] text-[#4687b8]">
            {content.rate.value}
          </span>
          <div
            data-home-mobile-forklift
            className="absolute inset-y-0 -left-[20%] w-[130%]"
          >
            <Image
              src={content.images.forklift}
              unoptimized
              alt="SEMPA export container"
              fill
              sizes="(max-width:767px) 100vw,510px"
              className="object-contain object-left"
            />
          </div>
        </div>
        <article className="relative rounded-[30px] border border-[#9eb7d070] bg-white/35 p-7 before:pointer-events-none before:absolute before:-inset-x-24 before:-top-24 before:-bottom-48 before:-z-10 before:bg-[radial-gradient(ellipse_at_55%_65%,white_25%,#ffffffcc_45%,transparent_75%)] before:blur-2xl">
          <h3 className="text-[27px] leading-none [overflow-wrap:anywhere] text-[#1d2049]">
            {content.join.title}
          </h3>
          <p className="mb-6 mt-4 text-[15px] [overflow-wrap:anywhere] leading-[1.15] text-[#0d5792]">
            {content.join.description}
          </p>
          <ApplyButton label={content.join.button.text} href={applyHref} aria-label={content.join.title} width={126} height={44} fontSize={15} />
        </article>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-linear-to-b from-transparent via-white/70 to-white" />
    </section>
  );
}

type SempaGlobalProps = {
  id?: string;
  className?: string;
  applyHref?: string;
  compactApplyHref?: string;
};

/** Shared export statistics, globe, forklift, and partnership card. */
function SempaGlobalView({
  id = "sempa-global",
  className = "",
  applyHref,
  compactApplyHref,
}: SempaGlobalProps) {
  const content=useSempaGlobal();
  const target=applyHref??content.join.button.href??"/career";
  return (
    <div
      id={id}
      data-home-global-slot
      data-sempa-global
      className={`w-full [--sempa-global-unit:clamp(0.7px,0.0694444444vw,1.777778px)] [font-family:var(--font-sf-pro),sans-serif] [font-variation-settings:'wght'_410,'wdth'_125] ${className}`}
    >
      <MobileGlobal applyHref={compactApplyHref??target} />
      <DesktopSempaGlobal applyHref={target} />
    </div>
  );
}

export default function SempaGlobal(props:SempaGlobalProps){
 return <Suspense fallback={<SempaGlobalView {...props}/>}><SempaGlobalData><SempaGlobalView {...props}/></SempaGlobalData></Suspense>;
}
