"use client";
import {useSitePathname} from "@/components/routing/RoutingProvider";
import {SiteAnchor} from "@/components/routing/SiteLink";
import HomeMediaVideo from "@/features/home/HomeMediaVideo";


import Image from "next/image";
import trioLogo from "@/assets/trio-logo.png";
import {useChromeContent} from "../ChromeContent";
import type {ChromeColumn} from "@/lib/content/site-chrome";

import {useLayoutEffect,useRef,type CSSProperties,type ReactNode} from "react";

const agencyLogoUrl = "https://www.triocreative.com.tr/";
const whiteLogoUrl = "https://www.artechyazilim.com/";

function FooterPartnerLogos({ className = "" }: { className?: string }) {
  const linkClassName = "block shrink-0 transition-opacity duration-300 ease-out hover:opacity-75 focus-visible:opacity-75 motion-reduce:transition-none";
  return (
    <div data-footer-partner-logos className={`flex items-center justify-between gap-4 sm:justify-end ${className}`}>
      <a href={agencyLogoUrl} className={linkClassName + " size-12 sm:size-14"}>
        <Image src={trioLogo} alt="Trio Creative" sizes="(min-width: 640px) 56px, 48px" className="size-full scale-[1.12] object-contain" />
      </a>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-white/30" />
      <a href={whiteLogoUrl} className={linkClassName + " w-[3.625rem] sm:w-[4.25rem]"}>
        <Image src="/footer/white-logo.png" alt="Artech Yazılım" width={926} height={549} unoptimized className="h-auto w-full" />
      </a>
    </div>
  );
}

// Keep translated titles inside the space above the fixed brand artwork.
// Keep the desktop headline within the left half; only overflow reduces type size.
function FooterHeading({children,className,style}:{children:ReactNode;className:string;style?:CSSProperties}){
 const ref=useRef<HTMLHeadingElement>(null);
 useLayoutEffect(()=>{
  const element=ref.current;if(!element)return;
  let disposed=false,lastWidth=0;
  const fit=()=>{
   if(disposed)return;
   element.style.removeProperty("font-size");
   const computed=getComputedStyle(element),base=parseFloat(computed.fontSize),height=parseFloat(computed.maxHeight);
   lastWidth=element.clientWidth;
   if(!lastWidth||!Number.isFinite(height)||height<=0)return;
   const fits=()=>element.scrollHeight<=height+1&&element.scrollWidth<=element.clientWidth+1;
   if(fits())return;
   let low=1,high=base;
   for(let step=0;step<12;step++){const middle=(low+high)/2;element.style.fontSize=`${middle}px`;if(fits())low=middle;else high=middle;}
   element.style.fontSize=`${low}px`;
  };
  fit();
  const resize=new ResizeObserver(()=>{if(Math.abs(element.clientWidth-lastWidth)>.5)fit();});resize.observe(element);
  window.addEventListener("resize",fit);document.fonts.addEventListener("loadingdone",fit);
  void document.fonts.ready.then(fit);
  return()=>{disposed=true;resize.disconnect();window.removeEventListener("resize",fit);document.fonts.removeEventListener("loadingdone",fit);};
 },[children]);
 return <h2 ref={ref} data-footer-title className={`min-w-0 whitespace-normal [overflow-wrap:anywhere] ${className}`} style={{...style,maxHeight:"var(--footer-title-height)"}}>{children}</h2>;
}

// ============================================================
// FOOTER VARIANT
// ============================================================

type FooterVariant = "default" | "green-pump" | "foundry";

type FooterProps = {
  variant?: FooterVariant;
};

const footerThemes = {
  default: { directory: "/footer", accent: "#6DB7E0", navigation: "#9EB7D0", legal: "#9EB7D0", copyright: "#4687B8" },
  "green-pump": { directory: "/footer/green-pump", accent: "#488fba", navigation: "#fff", legal: "#488fba", copyright: "#fff" },
  foundry: { directory: "/footer/foundry", accent: "#ed0014", navigation: "#ed0014", legal: "#ed0014", copyright: "#ed0014" },
} as const;

const foundryHeading = "bg-linear-to-b from-[#ff0018] via-[#e40012] to-[#79000b] bg-clip-text text-transparent!";

// ============================================================
// SOCIAL LINKS
// ============================================================

function useFooterData(){const content=useChromeContent();return {...content,footer:content.chrome_footer,columns:content.chrome_navigation.columns.map(column=>[column.label,column.children] as const),socialLinks:content.chrome_footer.socials.map(item=>({name:item.label,file:item.id.toLowerCase(),href:item.href})),legalLinks:content.chrome_footer.legal};}

const sfProRegular: CSSProperties = {
  fontFamily: "var(--font-sf-pro), Arial, sans-serif",
  fontWeight: 410,
  fontVariationSettings: '"wght" 410, "wdth" 132, "opsz" 12',
};

const footerNavTitleStyle: CSSProperties = {
  fontFamily: "var(--font-sf-pro), Arial, sans-serif",
  fontWeight: 760,
  fontVariationSettings: '"wght" 760, "wdth" 132, "opsz" 12',
  color: "#6DB7E0",
};

const footerNavLinkStyle: CSSProperties = {
  fontFamily: "var(--font-sf-pro), Arial, sans-serif",
  fontWeight: 410,
  fontVariationSettings: '"wght" 410, "wdth" 132, "opsz" 12',
  color: "#9EB7D0",
};

// ============================================================
// FOOTER NAV COLUMN
// ============================================================

type FooterNavColumnProps = {
  title: string;
  links: ChromeColumn["children"];
  className: string;
  variant: FooterVariant;
};

function FooterNavColumn({ title, links, className, variant }: FooterNavColumnProps) {
  return (
    <nav
      aria-label={title}
      className={`
        absolute z-20
        top-[65%]
        w-[120px]
        xl:top-[67.8138%]
        ${className}
      `}
    >
      <h3
        className="
          m-0 font-sans
          text-[12px]
          leading-[139%]
          tracking-[-0.1em]
          2xl:text-[13.1px]
        "
        style={variant === "default" ? footerNavTitleStyle : { ...footerNavTitleStyle, color: footerThemes[variant].navigation }}
      >
        {title}
      </h3>

      <ul className="m-0 list-none p-0">
        {links.map((link) => (
          <li key={link.id} className="m-0 p-0">
            <SiteAnchor
              href={link.href}
              className="
                block w-fit max-w-full
                cursor-pointer
                font-sans
                text-[12px]
                leading-[139%]
                tracking-[-0.1em]
                transition-colors
                duration-300 ease-out
                2xl:text-[13.1px]
              "
              style={variant === "default" ? footerNavLinkStyle : { ...footerNavLinkStyle, color: footerThemes[variant].navigation }}
              onMouseEnter={(event) => {
                event.currentTarget.style.color = "#FFFFFF";
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.color = footerThemes[variant].navigation;
              }}
            >
              {link.label}
            </SiteAnchor>
          </li>
        ))}
      </ul>
    </nav>
  );
}


function GreenFooterAddress() {
 const {chrome_footer:footer}=useChromeContent();
 return <address className="not-italic text-[2.7vw] leading-[1.15] sm:text-[11px] lg:text-[.91vw] xl:text-xs 2xl:text-[13.1px]"><span className="whitespace-pre-line">{footer.address}</span><br/><SiteAnchor href={"mailto:"+footer.email} className="underline! underline-offset-2">{footer.email}</SiteAnchor></address>;
}


function ResponsiveFooter({ variant, continueAboutBackground = false }: { variant: FooterVariant; continueAboutBackground?: boolean }) {
  const {footer,footerAsset,columns,socialLinks,legalLinks}=useFooterData();
  const theme = footerThemes[variant];
  const asset = (name: string) => footerAsset(theme.directory + "/" + name);
  const green = variant === "green-pump";
  const foundry = variant === "foundry";
  const themed = variant !== "default";
  return (
    <footer data-default-responsive-footer={!themed || undefined} data-green-pump-footer={green || undefined} data-foundry-footer={foundry || undefined} className={`relative isolate z-50 w-full overflow-visible font-sans xl:hidden ${continueAboutBackground ? "-mt-[20vw] bg-transparent sm:-mt-24" : "bg-white"}`} style={sfProRegular}>
      {continueAboutBackground&&<div aria-hidden="true" className="h-[20vw] sm:h-24" />}
      <Image src={asset("green-pump-logo.svg")} alt="Green Pump by SEMPA" width={119} height={189} unoptimized className={`pointer-events-none absolute left-1/2 z-30 h-auto w-[20vw] -translate-x-1/2 -translate-y-1/2 sm:w-24 ${continueAboutBackground ? "top-[20vw] sm:top-24" : "top-0"}`} />
      <div className={"relative isolate " + (green ? "bg-[#101905] sm:bg-[#e3e9e5]" : foundry ? "bg-[#030604]" : "bg-[#002536]")}>
        {foundry ? (
          <HomeMediaVideo src={asset("mobile-footer-red.mp4")} autoPlay muted loop playsInline disablePictureInPicture className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-top sm:hidden!" />
        ) : (
          <Image src={asset(green ? "mobile-footer-green.jpg" : "footer-mobile.jpg")} alt="" fill unoptimized sizes="100vw" className={green ? "pointer-events-none -z-10 object-cover object-top sm:hidden!" : "pointer-events-none -z-10 object-fill"} />
        )}
        {themed && (
          <HomeMediaVideo src={asset("background.mp4")} autoPlay muted loop playsInline disablePictureInPicture className="pointer-events-none absolute inset-0 -z-10 hidden! h-full w-full object-cover object-center sm:block!" />
        )}
        <div className="relative h-[155vw] sm:h-[90vw] md:h-[76vw]">
          <FooterHeading className={"absolute left-1/2 top-[26vw] m-0 w-[84%] -translate-x-1/2 text-center text-[7.1vw] font-normal leading-[1.04] tracking-[-0.025em] sm:top-24 sm:w-[84%] sm:text-[40px] md:top-20 md:text-[42px] [--footer-title-height:58vw] sm:[--footer-title-height:calc(43vw-120px)] md:[--footer-title-height:calc(35vw-104px)] " + (green ? "text-[#00ff13] sm:text-[#488fba]" : foundry ? foundryHeading : "text-[#6db7e0]")}>
            {footer.title}
          </FooterHeading>
          {foundry ? (
            <div role="img" aria-label="SEMPA" className="absolute left-1/2 top-[88vw] aspect-[706/195] w-[46%] -translate-x-1/2 sm:top-[43vw] sm:w-[32%] md:top-[35vw] bg-[#ed0014]" style={{ mask: "url('" + asset("sempa-logo.png") + "') center / contain no-repeat" }} />
          ) : green ? (
            <picture>
              <source media="(min-width: 640px)" srcSet={asset("sempa-blue.png")} />
              <Image src={asset("sempa-green.png")} alt="SEMPA" width={706} height={195} unoptimized className="absolute left-1/2 top-[88vw] h-auto w-[46%] -translate-x-1/2 sm:top-[43vw] sm:w-[32%] md:top-[35vw] sm:[filter:brightness(.8)_saturate(2)]" />
            </picture>
          ) : (
          <Image src={footerAsset("/footer/sempa-gray.png")} alt="SEMPA" width={706} height={195} unoptimized className="absolute left-1/2 top-[88vw] h-auto w-[46%] -translate-x-1/2 sm:top-[43vw] sm:w-[32%] md:top-[35vw]" />
          )}
        </div>
        <div className={"relative min-h-[278vw] px-[10.5%] pb-[10vw] pt-[16vw] sm:backdrop-blur-[8px] sm:min-h-0 sm:px-[9%] sm:pb-16 sm:pt-20 " + (green ? "backdrop-blur-[8px] bg-[linear-gradient(180deg,#0c1404a6_0%,#0c1404e6_65%,#0c1404_100%)] sm:bg-[linear-gradient(180deg,#555b6059_0%,#4a4b4cd9_72%,#303232f2_100%)]" : foundry ? "bg-[linear-gradient(180deg,#03060400_0%,#03060480_65%,#030604e6_100%)] sm:bg-[linear-gradient(180deg,#03060440_0%,#030604c9_72%,#030604f2_100%)]" : "backdrop-blur-[8px] bg-[linear-gradient(180deg,#00253650_0%,#001a25b3_30%,#020a0bed_100%)]")}>
          <Image src={asset("slogan.png")} alt="I'm Pump Technology" width={908} height={176} unoptimized className="absolute left-1/2 top-[-5.6vw] h-auto w-[65%] -translate-x-1/2 sm:top-[-24px] sm:w-[40%]" />
          <div className={"grid grid-cols-2 gap-x-[10vw] gap-y-[3vw] text-[3.05vw] leading-[1.35] tracking-[-0.025em]  sm:gap-x-12 sm:gap-y-6 sm:text-[14px] md:grid-cols-3 md:gap-x-10 " + (green ? "text-[#a6c83f] sm:text-white" : foundry ? "text-[#ed0014]" : "text-[#9eb7d0]")}>
            {columns.map(([title, links]) => (
              <nav key={title} aria-label={title} className="min-w-0">
                <h3 className={"m-0 " + (green ? "text-[#00ff13] sm:text-white" : foundry ? "text-[#ed0014]" : "text-[#6db7e0]")} style={{ fontWeight: 760, fontVariationSettings: '\"wght\" 760, \"wdth\" 132, \"opsz\" 12' }}>{title}</h3>
                <ul className="m-0 list-none p-0">
                  {links.map((link) => <li key={link.id}><SiteAnchor href={link.href} className="transition-opacity hover:opacity-70">{link.label}</SiteAnchor></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <Image src={asset("turkey-pump-industry.png")} alt="Turkey Pump Industry Export Leader" width={293} height={149} unoptimized className="mx-auto mt-[5.5vw] h-auto w-[25%] sm:mt-10 sm:w-28" />
          <div className={"mt-[6vw] text-center  sm:mt-7 " + (green ? "text-[#00ff13] sm:text-[#488fba]" : foundry ? "text-[#ed0014]" : "text-[#6db7e0]")}>
            <GreenFooterAddress />
            <SiteAnchor href={"tel:"+footer.phone.replace(/[^+0-9]/g,"")} className="mt-[3vw] inline-block text-[6vw] leading-none underline! underline-offset-2 sm:mt-4 sm:text-3xl">{footer.phone}</SiteAnchor>
          </div>
          <div className="mt-[11vw] flex justify-center gap-[1.3vw] sm:mt-9 sm:gap-2">
            {[socialLinks[0], socialLinks[1], socialLinks[3], socialLinks[2]].map((social) => (
              <SiteAnchor key={social.name} href={social.href} aria-label={social.name} className="block w-[6.4vw] transition-opacity hover:opacity-70 sm:w-7">
                {green ? (
                  <picture>
                    <source media="(min-width: 640px)" srcSet={asset("white-" + social.file + ".webp")} />
                    <Image src={asset(social.file + "-green.png")} alt="" width={26} height={26} unoptimized className={`w-full object-contain ${social.file === "facebook" ? "aspect-[100/104]" : "aspect-[101/104]"}`} />
                  </picture>
                ) : (
                  <Image src={asset((foundry ? "red-" : "") + social.file + ".webp")} alt="" width={26} height={26} unoptimized className="h-auto w-full" />
                )}
              </SiteAnchor>
            ))}
          </div>
          <p className={"mx-auto mb-0 mt-[6vw] max-w-[90%] text-center text-[3.05vw] leading-[1.2]  sm:mt-6 sm:text-xs " + (green ? "text-[#a6c83f] sm:text-white" : foundry ? "text-[#ed0014]" : "text-[#6db7e0]")}>{footer.copyright}</p>
          <div className={"mx-auto mt-[3vw] flex w-[85%] flex-col items-center text-center text-[3.05vw] leading-[1.35] tracking-[-0.04em]  underline! underline-offset-2 sm:mt-4 sm:text-xs " + (green ? "text-[#a6c83f] sm:text-[#488fba]" : foundry ? "text-[#ed0014]" : "text-[#9eb7d0]")}>
            {legalLinks.map((link) => <SiteAnchor key={link.label} href={link.href}>{link.label}</SiteAnchor>)}
          </div>
          <FooterPartnerLogos className="mt-6" />
        </div>
      </div>
    </footer>
  );
}

// ============================================================
// FOOTER COMPONENT
// ============================================================

export default function Footer({ variant }: FooterProps) {
  const {footer,footerAsset,columns,socialLinks,legalLinks}=useFooterData();
  const pathname = useSitePathname() ?? "";

  // ----------------------------------------------------------
  // ROUTE DETECTION
  // ----------------------------------------------------------

  const pathSegments = pathname.split("/");

  const detectedVariant: FooterVariant = pathSegments.includes("green-pump")
    ? "green-pump"
    : pathSegments.includes("foundry")
      ? "foundry"
      : "default";

  const activeVariant = variant ?? detectedVariant;

  const theme = footerThemes[activeVariant];
  const green = activeVariant === "green-pump";
  const foundry = activeVariant === "foundry";
  const themed = green || foundry;
  const asset = (name: string) => footerAsset(theme.directory + "/" + name);
  const video = themed ? asset("background.mp4") : null;

  return (
    <>
    <ResponsiveFooter variant={activeVariant} continueAboutBackground={pathname === "/about-us"} />
    <footer
      data-green-pump-footer={green || undefined}
      data-foundry-footer={foundry || undefined}
      style={themed ? { backgroundColor: foundry ? "#030604" : "#e3e9e5" } : undefined}
      className="
        hidden xl:block font-sans
        relative isolate z-50
        w-full
        min-h-[700px]
        overflow-visible
        bg-[#031725]
        xl:h-[988px]
        2xl:h-[1080px]
      "
    >
      {/* =====================================================
          BACKGROUND VIDEO / IMAGE

          FOUNDRY:
          foundry-footer-pingpong.mp4

          DEFAULT:
          footer1.png

          PING-PONG LOOP:
          Videolar ileri + geri birleştirildiği için
          native loop ile sürekli tekrar eder.
      ===================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 z-0
          overflow-hidden
        "
      >
        {video ? (
          <HomeMediaVideo
            key={video}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            className={`
              absolute inset-0
              h-full w-full
              object-cover
              object-center
              ${green ? "scale-[1.025]" : ""}
            `}
          >
            <source src={video} type="video/mp4" />
          </HomeMediaVideo>
        ) : (
          <div
            className="
              absolute inset-0
              bg-cover
              bg-center
              bg-no-repeat
            "
            style={{
              backgroundImage: "url('" + asset("footer1.png") + "')",
            }}
          />
        )}
      </div>

      {/* =====================================================
          FIGMA BLUR

          Top: slogan top plus half its height (width × 22/227)
          Blur: 15px
          Background: #000000 / 20%
      ===================================================== */}

      <div
        aria-hidden="true"
        className={"pointer-events-none absolute inset-x-0 bottom-0 top-[59.413%] z-[1] mt-[calc(15.7639%*22/227)] " + (themed
          ? "backdrop-blur-[8px] " + (foundry ? "bg-[linear-gradient(180deg,#03060440_0%,#030604c9_72%,#030604f2_100%)]" : "bg-[linear-gradient(180deg,#555b6059_0%,#4a4b4cd9_72%,#303232f2_100%)]")
          : "bg-black/20 backdrop-blur-[15px]")}
      />

      {/* =====================================================
          GREEN PUMP SVG
      ===================================================== */}

      <div
        className="
          pointer-events-none
          absolute z-30

          right-[24px]
          top-[-75px]
          w-[100px]

          sm:right-[60px]
          sm:w-[119px]
          sm:top-[-108px]

          xl:right-auto
          xl:left-[83.4028%]
          xl:top-0 xl:-translate-y-1/2
          xl:w-[8.2639%]
        "
        style={{
          aspectRatio: "135 / 189",
        }}
      >
        <Image
          src={asset("green-pump-logo.svg")}
          alt="Green Pump"
          fill
          unoptimized
          sizes="(min-width: 1280px) 9vw, 135px"
          className="object-contain"
        />
      </div>

      {/* =====================================================
          SOL ÜST BAŞLIK
      ===================================================== */}

      <div
        className="
          absolute z-10
          left-6 top-[48px]
          w-[calc(100%-48px)]

          xl:left-[8.125%]
          xl:top-[6.3765%]
          xl:w-[41.875%]
          xl:h-[10.6275%]
        "
      >
        <FooterHeading
          className={`
            m-0 font-sans [--footer-title-height:180px]
            text-[28px]
            font-normal
            leading-[100%]
            tracking-normal
            text-[#6DB7E0]

            sm:text-[32px]
            xl:text-[2.5vw]
          ` + (foundry ? foundryHeading : "")}
          style={{
            fontFamily: "var(--font-sf-pro), Arial, sans-serif",
            fontWeight: 410,
            fontVariationSettings: '"wght" 410, "wdth" 132, "opsz" 28',
            letterSpacing: 0,
            color: green ? theme.accent : undefined,
          }}
        >
          <span className="block">{footer.title}</span>
        </FooterHeading>
      </div>

      {/* =====================================================
          SEMPA LOGOSU
      ===================================================== */}

      <div
        className="
          absolute z-10

          left-[24px]
          top-[227px]
          h-[72px]
          w-[253px]

          xl:left-[8.125%]
          xl:top-[27.7%]
          xl:h-[7.8%]
          xl:w-[19%]
        "
      >
        {foundry ? (
          <div role="img" aria-label="SEMPA" className="absolute inset-0 bg-[#ed0014] xl:-translate-x-[1.151%]" style={{ mask: "url('" + asset("sempa-logo.png") + "') left center / contain no-repeat" }} />
        ) : (
        <Image
          src={asset(green ? "sempa-blue.png" : "sempa-gray.png")}
          alt="SEMPA"
          fill
          unoptimized
          sizes="(min-width: 1280px) 19vw, 253px"
          className={`object-contain object-left xl:-translate-x-[1.151%] ${green ? "[filter:brightness(.8)_saturate(2)]" : ""}`}
        />
        )}
      </div>

      {/* =====================================================
          ADRES VE E-POSTA
      ===================================================== */}

      <div
        className="
          absolute z-10

          left-[24px]
          top-[390px]
          w-[calc(100%-48px)]
          max-w-[380px]

          xl:left-[8.125%]
          xl:top-[46.2551%]
          xl:w-[20.0694%]
          xl:max-w-none
        "
      >
        <address
          className="
            m-0 not-italic
            font-sans
            text-[12px]
            leading-[109%]
            tracking-normal
            text-[#6DB7E0]
            2xl:text-[13.1px]
          "
          style={{
            ...sfProRegular,
            color: theme.accent,
            letterSpacing: 0,
          }}
        >
          <span className="block whitespace-pre-line">{footer.address}</span>

          <SiteAnchor
            href={"mailto:"+footer.email}
            className="
              block w-fit
              transition-colors duration-300
            "
            style={{
              color: theme.accent,
              textDecorationLine: "underline",
              textDecorationStyle: "solid",
              textDecorationColor: "currentColor",
              textDecorationThickness: "auto",
              textUnderlineOffset: "2px",
              textDecorationSkipInk: "none",
            }}
          >
            {footer.email}
          </SiteAnchor>
        </address>
      </div>

      {/* =====================================================
          TELEFON NUMARASI
      ===================================================== */}

      <div
        className="
          absolute z-10

          left-[24px]
          top-[455px]
          w-[180px]

          xl:left-[8.125%]
          xl:top-[53.2389%]
          xl:w-[10.1389%]
          xl:h-[4.251%]
        "
      >
        <SiteAnchor
          href={"tel:"+footer.phone.replace(/[^+0-9]/g,"")}
          className="
            inline-block w-fit
            whitespace-nowrap
            font-sans
            text-[28px]
            leading-[139%]
            xl:text-[30px]
            2xl:text-[32.8px]
          "
          style={{
            fontFamily: "var(--font-sf-pro), Arial, sans-serif",
            fontWeight: 410,
            fontVariationSettings: '"wght" 410, "wdth" 132, "opsz" 30',
            letterSpacing: "-0.1em",
            color: theme.accent,
            textDecoration: "none",
            borderBottom: "1px solid " + theme.accent,
            paddingBottom: "0px",
          }}
        >
          {footer.phone}
        </SiteAnchor>
      </div>

      {/* =====================================================
          I'M PUMP TECHNOLOGY
      ===================================================== */}

      <div
        className="
          absolute z-10

          right-6
          top-[57%]
          w-[180px]

          sm:w-[227px]

          xl:right-auto
          xl:left-[75.9028%]
          xl:top-[59.413%]
          xl:w-[15.7639%]
        "
        style={{
          aspectRatio: "227 / 44",
        }}
      >
        <Image
          src={asset("slogan.png")}
          alt="I'm Pump Technology"
          fill
          unoptimized
          sizes="(min-width: 1280px) 16vw, 227px"
          className="object-contain"
        />
      </div>

      {/* =====================================================
          TURKEY PUMP INDUSTRY
      ===================================================== */}

      <div
        className="
          absolute z-10

          right-[24px]
          top-[70%]
          w-[135px]

          sm:w-[146px]

          xl:right-auto
          xl:left-[81.3889%]
          xl:top-[69.8381%]
          xl:w-[10.1708%]
        "
        style={{
          aspectRatio: "146.46 / 74.37",
        }}
      >
        <Image
          src={asset("turkey-pump-industry.png")}
          alt="Turkey Pump Industry Export Leader"
          fill
          unoptimized
          sizes="(min-width: 1280px) 11vw, 146px"
          className="object-contain"
        />
      </div>

      {/* =====================================================
          FOOTER NAVIGATION
      ===================================================== */}

      <FooterNavColumn
        variant={activeVariant}
        title={columns[0][0]}
        links={columns[0][1]}
        className="
          left-[24px]
          w-[185px]
          xl:left-[8.125%]
          xl:w-[13%]
        "
      />

      <FooterNavColumn
        variant={activeVariant}
        title={columns[1][0]}
        links={columns[1][1]}
        className="
          left-[210px]
          xl:left-[21.4583%]
          xl:w-[8.3333%]
        "
      />

      <FooterNavColumn
        variant={activeVariant}
        title={columns[2][0]}
        links={columns[2][1]}
        className="
          left-[360px]
          xl:left-[32.2917%]
          xl:w-[8.3333%]
        "
      />

      <FooterNavColumn
        variant={activeVariant}
        title={columns[3][0]}
        links={columns[3][1]}
        className="
          left-[510px]
          w-[119px]
          xl:left-[43.125%]
          xl:w-[8.2639%]
        "
      />

      <FooterNavColumn
        variant={activeVariant}
        title={columns[4][0]}
        links={columns[4][1]}
        className="
          left-[650px]
          w-[93px]
          xl:left-[53.8889%]
          xl:w-[6.4583%]
        "
      />

      <FooterNavColumn
        variant={activeVariant}
        title={columns[5][0]}
        links={columns[5][1]}
        className="
          left-[775px]
          w-[93px]
          xl:left-[62.8472%]
          xl:w-[6.4583%]
        "
      />

      {/* =====================================================
          SOCIAL MEDIA

          GREEN PUMP:
          white-facebook.webp
          white-instagram.webp
          white-linkedin.webp
          white-youtube.webp

          FOUNDRY:
          red-facebook.webp
          red-instagram.webp
          red-linkedin.webp
          red-youtube.webp
      ===================================================== */}

      <div
        className="
          absolute z-20

          right-[24px]
          bottom-[75px]

          flex h-[26px] w-[112px]
          items-center
          justify-between

          xl:right-auto
          xl:bottom-auto
          xl:left-[71.3194%]
          xl:top-[89.4737%]
          xl:h-[1.80556vw]
          xl:w-[7.7778%]
        "
      >
        {socialLinks.map((social) => {
          const iconSrc = asset((foundry ? "red-" : green ? "white-" : "") + social.file + ".webp");

          return (
            <SiteAnchor
              key={social.name}
              href={social.href}
              aria-label={social.name}
              className="
                group relative block
                h-full
                w-[22.2143%]
                shrink-0
                cursor-pointer

                transition-transform
                duration-300 ease-out
                hover:-translate-y-[3px]
              "
            >
              <Image
                src={iconSrc}
                alt={social.name}
                fill
                unoptimized
                sizes="(min-width: 1280px) 2vw, 25px"
                className="
                  object-contain
                  transition-opacity
                  duration-300
                  group-hover:opacity-75
                "
              />
            </SiteAnchor>
          );
        })}
      </div>

      {/* =====================================================
          YASAL BAĞLANTILAR
      ===================================================== */}

      <div
        className="
          absolute z-20

          left-[24px]
          bottom-[65px]
          w-[calc(100%-48px)]

          xl:bottom-auto
          xl:left-[8.125%]
          xl:top-[94.8381%]
          xl:w-[36.875%]
        "
      >
        <div
          className="
            flex flex-wrap
            items-center
            gap-x-[4px] gap-y-[4px]
            font-sans text-[12px]
            leading-[139%]

            xl:flex-nowrap
            xl:whitespace-nowrap
            2xl:text-[13.1px]
          "
          style={{
            fontFamily: "var(--font-sf-pro), Arial, sans-serif",
            fontWeight: 300,
            fontVariationSettings: '"wght" 300, "wdth" 132, "opsz" 12',
            letterSpacing: "-0.1em",
            color: theme.legal,
          }}
        >
          {legalLinks.map((link, index) => (
            <span
              key={link.label}
              className="inline-flex items-center gap-[4px]"
            >
              {index > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    color: theme.legal,
                    textDecoration: "none",
                    fontWeight: 300,
                  }}
                >
                  {themed ? "·" : "•"}
                </span>
              )}

              <SiteAnchor
                href={link.href}
                className="
                  inline-block cursor-pointer
                  transition-opacity duration-300
                  hover:opacity-70
                "
                style={{
                  color: theme.legal,
                  fontWeight: 300,
                  textDecorationLine: "underline",
                  textDecorationStyle: "solid",
                  textDecorationColor: theme.legal,
                  textDecorationThickness: "0.6px",
                  textUnderlineOffset: "2px",
                  textDecorationSkipInk: "none",
                }}
              >
                {link.label}
              </SiteAnchor>
            </span>
          ))}
        </div>
      </div>

      {/* =====================================================
          COPYRIGHT
      ===================================================== */}

      <div
        className="
          absolute z-10

          right-[24px]
          bottom-[25px]
          w-auto

          xl:right-auto
          xl:bottom-auto
          xl:left-[70.9028%]
          xl:top-[94.8381%]
          xl:w-[20.3472%]
        "
      >
        <p
          className="
            m-0 whitespace-nowrap
            font-sans
            text-[12px]
            leading-[109%]
            tracking-normal
            2xl:text-[13.1px]
          "
          style={{
            fontFamily: "var(--font-sf-pro), Arial, sans-serif",
            fontWeight: 410,
            fontVariationSettings: '"wght" 410, "wdth" 132, "opsz" 12',
            letterSpacing: 0,
            color: theme.copyright,
          }}
        >
          {footer.copyright}
        </p>
      </div>
      <FooterPartnerLogos className="absolute bottom-[6.5%] right-[3%] z-20" />
    </footer>
    </>
  );
}
