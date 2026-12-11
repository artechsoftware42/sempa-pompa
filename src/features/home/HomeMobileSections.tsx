"use client";
import {useHomeContent,useUpcomingEvents,useUpcomingEventContent,useHomeEventDates,useHomeLocale,homeLines} from "./HomeData";

import Image from "next/image";
import Link from "@/components/routing/SiteLink";
import {useSiteRouter} from "@/components/routing/RoutingProvider";
import { useState, useSyncExternalStore, useRef, useLayoutEffect, type ReactNode } from "react";
import HomeMediaVideo from "./HomeMediaVideo";

const compactQuery = "(max-width: 1023px)";
function subscribe(listener: () => void) {
  const query = matchMedia(compactQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
export function useHomeCompact() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(compactQuery).matches,
    () => false,
  );
}
const blue = "bg-linear-to-b from-[#005eff] to-[#001ea2]";
const heading =
  "text-[clamp(28px,7.4vw,46px)] leading-[1.02] tracking-[-.05em] font-normal";
export function MobilePill({
  children,
  href,
  blueButton = false,
}: {
  children: ReactNode;
  href: string;
  blueButton?: boolean;
}) {
  return (
    <Link
      href={href}
      style={{ color: blueButton ? "#F7F7F7" : "#27272A" }}
      className={`inline-flex min-h-11 max-w-full self-start shrink-0 items-center gap-3 rounded-full border border-[#9eb7d080] py-1.5 pl-4 pr-1.5 text-[15px] leading-none shadow-[0_3px_18px_#005eff20] ${blueButton ? `${blue} text-white` : "bg-white/45 text-[#27272a]"}`}
    >
      <span className="min-w-0 break-words [overflow-wrap:anywhere]">{children}</span>
      <span
        aria-hidden="true"
        className={`size-8 shrink-0 rounded-full ${blue} shadow-[0_0_15px_#005eff55]`}
      />
    </Link>
  );
}
function FactoryMobileLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const router = useSiteRouter();
  const [opening, setOpening] = useState(false);
  return (
    <Link
      href={href}
      data-factory-mobile-link
      data-opening={opening}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        if (opening) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          router.push(href);
          return;
        }
        setOpening(true);
      }}
      style={{
        color: opening ? "#27272A" : "#F7F7F7",
        background: opening ? "#f7f7f7" : "linear-gradient(#005eff,#001ea2)",
      }}
      className="relative block h-11 w-full max-w-[190px] shrink-0 overflow-hidden rounded-full border border-[#9eb7d080] shadow-[0_4px_15px_#005eff30] transition-[background,color] duration-500"
    >
      <span
        className="absolute top-1/2 w-[calc(100%-60px)] -translate-y-1/2 break-words text-[clamp(11px,3.3vw,15px)] leading-[1.05] transition-[left] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ left: opening ? 44 : 14 }}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        data-factory-orb
        onTransitionEnd={(event) => {
          if (event.propertyName === "left" && opening) router.push(href);
        }}
        className={`absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full shadow-[0_0_15px_#005eff55] transition-[left] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${blue}`}
        style={{ left: opening ? 6 : "calc(100% - 38px)" }}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          className={`text-white transition-opacity duration-300 ${opening ? "opacity-100" : "opacity-0"}`}
        >
          <path
            d="M5 19 19 5M5 5h14v14"
            stroke="currentColor"
            strokeWidth="3"
          />
        </svg>
      </span>
    </Link>
  );
}

export function MobileFactory() {
  const copy=useHomeContent().home_factory;
  const stats=copy.cards.map(c=>({id:c.id,value:c.value,label:c.title,copy:c.description,button:c.button.text,href:c.button.href}));
  return (
    <section
      id="factory"
      className="relative isolate overflow-hidden px-2 pb-20 pt-14 text-[#0d5792]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_25%_65%,#005eff66,transparent_56%)] [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_75%,transparent)]" />
      <div className="mx-auto max-w-[720px]">
        <div className="mx-auto mb-6 h-12 w-20"><Image src={copy.images.coordinates} alt="Since 1972" width={80} height={48} className="size-full object-contain mix-blend-multiply" /></div>
        <h2 className={`${heading} bg-linear-to-b from-[#005eff] to-[#001ea2] bg-clip-text text-center text-transparent`}>
          {copy.heading.title}
        </h2>
        <p className="mx-auto mb-6 mt-6 max-w-xl px-4 text-center text-[clamp(16px,4.15vw,24px)] leading-[1.15] text-[#27272a]">
          {copy.heading.description}
        </p>
        {stats.map((s, i) => (
          <div key={s.id}>
            {i === 1 && (
              <HomeMediaVideo
                autoPlay
                muted
                loop
                playsInline
                src={copy.videos.background}
                className="relative -z-10 -my-4 h-[38vw] max-h-72 w-full scale-150 object-cover mix-blend-multiply [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_80%,transparent)]"
              />
            )}
            <article className="relative my-3 grid min-h-[43vw] grid-cols-[39%_61%] rounded-[28px] border border-white/75 bg-white/20 md:min-h-[210px]">
              <div
                className={`flex min-w-0 flex-col justify-between rounded-[28px] p-4 text-white shadow-[0_8px_30px_#005eff40] ${blue}`}
              >
                <HomeMediaVideo
                  autoPlay
                  muted
                  loop
                  playsInline
                  src={copy.videos[s.id]}
                  className="size-9 object-contain mix-blend-screen"
                />
                <strong className="mt-3 text-[clamp(36px,11vw,64px)] font-normal leading-none tracking-[-.06em]">
                  {s.value}
                </strong>
                <span className="mt-1 max-w-28 break-words [overflow-wrap:anywhere] text-[clamp(11px,2.9vw,14px)] leading-none">
                  {s.label}
                </span>
              </div>
              <div className="flex min-w-0 flex-col items-start justify-center gap-5 px-4 py-5">
                <p className="text-[clamp(11px,3.15vw,15px)] leading-[1.05] text-[#27272a] md:text-base">
                  {s.copy}
                </p>
                <FactoryMobileLink href={s.href}>{s.button}</FactoryMobileLink>
              </div>
            </article>
          </div>
        ))}
        <div className="mt-16 flex flex-col items-center gap-3 text-[13px] text-[#9eb7d0]">
          <span>{copy.scrollText}</span>
          <div className="size-14 overflow-hidden rounded-xl bg-[#9eb7d0]"><HomeMediaVideo src={copy.videos.scroll} autoPlay muted loop playsInline aria-hidden="true" className="size-full object-cover mix-blend-screen" /></div>
        </div>
      </div>
    </section>
  );
}
type MobileStackItem = {
  id: number;
  title: string;
  titleColor: string;
  background: string;
  tags: { id: string; text: string }[];
  description: string;
  buttonText: string;
  href: string;
  image: string;
  imageAlt: string;
};
export function MobileStack({ cards }: { cards: MobileStackItem[] }) {
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const measure = () => section.current?.style.setProperty("--stack-header", `${header.getBoundingClientRect().height}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={section} id="stack-cards" className="relative px-2 pb-16 pt-24 [--stack-header:100px]">
      <div className="mx-auto max-w-[720px]">
        <div aria-hidden="true" className="pointer-events-none relative mx-auto h-12 w-[82%] rounded-t-[28px] bg-[#9eb7d0] blur-[3px] after:absolute after:-bottom-2 after:-left-[7%] after:h-8 after:w-[114%] after:rounded-t-[28px] after:bg-[#f7f7f7] after:blur-[3px]" />
        {cards.map((card) => (
          <article
            key={card.id}
            className="sticky mb-[20svh] flex h-[calc(100svh-var(--stack-header)-24px)] flex-col overflow-hidden rounded-[30px] p-[8vw] pb-0 shadow-[0_-8px_20px_#75a8cd22] md:p-8 md:pb-0"
            style={{
              top: "calc(var(--stack-header) + 12px)",
              background: card.background,
              color: card.titleColor,
            }}
          >
            <h2 className={`${heading} mb-5 shrink-0 line-clamp-2`}>{card.title}</h2>
            <div className="flex max-h-[12svh] shrink-0 flex-wrap items-start gap-1.5 overflow-hidden">
              {card.tags.map((t) => (
                <span
                  key={t.id}
                  className="max-w-full break-words rounded border border-current/30 px-2 py-1 text-[10px]"
                >
                  {t.text}
                </span>
              ))}
            </div>
            <p className="mb-5 mt-5 max-h-[20svh] shrink-0 overflow-hidden line-clamp-6 text-[clamp(13px,3.9vw,19px)] leading-[1.08] md:max-w-xl md:text-xl">
              {card.description}
            </p>
            <MobilePill href={card.href} blueButton>
              {card.buttonText}
            </MobilePill>
            <Image
              src={card.image}
              alt={card.imageAlt}
              width={620}
              height={540}
              sizes="(max-width:767px) 100vw, 720px"
              className="-mx-[8vw] mt-7 min-h-0 flex-1 w-[calc(100%+16vw)] max-w-none rounded-t-[28px] object-cover md:-mx-8 md:w-[calc(100%+64px)]"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
export function MobileSmartPump() {
 const copy=useHomeContent().home_smart_pump;
  return (
    <section
      id="smart-pump"
      className="overflow-hidden bg-[linear-gradient(to_bottom,white_0%,#e2f2ff_20%,#cce5ff_65%,#f7fbff_100%)] pb-20 pt-16 text-[#0d5792]"
    >
      <div className="mx-auto max-w-[720px]">
        <div className="px-6">
          <h2 className={heading}>
            {copy.heading.title}
          </h2>
          <p className="mt-6 text-[17px] leading-[1.16] text-[#9eb7d0] md:max-w-xl md:text-xl">
            {copy.heading.description}
          </p>
        </div>
        <div className="relative mt-12 h-[390px] md:h-[550px]">
          <div className="absolute left-6 right-6 top-0 z-10">
            <MobilePill href={copy.button.href}>{copy.button.text}</MobilePill>
          </div>
          <Image
            src={copy.images.hand}
            alt="Robotic hand holding a Sempa pump"
            fill
            sizes="(max-width:767px) 115vw,800px"
            className="object-contain object-right mix-blend-multiply"
          />

        </div>
        <div
          className="relative z-10 -mt-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none]"
          aria-label="Pump selection steps"
        >
          {copy.cards.map(({title:label}) => (
            <article
              key={label}
              className="flex min-h-[230px] break-words [overflow-wrap:anywhere] w-[66vw] max-w-[320px] shrink-0 snap-start items-center rounded-[36px] border border-white/70 bg-linear-to-br from-[#a7cbff80] to-white/60 p-8 text-[28px] leading-[1.05] tracking-[-.04em] shadow-[inset_0_0_30px_#005eff0a] md:w-[310px]"
            >
              {label}
            </article>
          ))}
        </div>
        <div className="mx-5 mt-10 flex min-h-[180px] items-center gap-4 rounded-[30px] border-l border-t border-white bg-white/30 p-6">
          <h3 className="w-1/2 text-[27px] leading-[1.05] tracking-[-.04em]">
            {copy.cardTitle}
          </h3>
          <HomeMediaVideo
            autoPlay
            muted
            loop
            playsInline
            src={copy.videos.fingerprint}
            className="w-1/2 object-contain mix-blend-multiply"
          />
        </div>
      </div>
    </section>
  );
}
type MobileNewsItem = {
  id: number;
  category: string;
  title: string;
  description: string;
  date: string;
  image: string;
  href: string;
};
export function MobileNews({ items }: { items: MobileNewsItem[] }) {
 const copy=useHomeContent().home_news;
 const locale=useHomeLocale();
 const events=useUpcomingEvents(),eventContent=useUpcomingEventContent(),eventDates=useHomeEventDates();
 const calendarDays=eventDates.map(value=>{const date=new Date(value);return {value,day:date.getUTCDate(),label:new Intl.DateTimeFormat(locale,{weekday:"short",timeZone:"UTC"}).format(date)};});
  const [day, setDay] = useState(0);
 const scheduledDates=new Set(events.map(event=>Date.parse(event.date+"T12:00:00Z")));
 const selectedEvents=events.filter(event=>Date.parse(event.date+"T12:00:00Z")===eventDates[day]);
 const displayedEvents=selectedEvents.length?[...selectedEvents,...events.filter(event=>!selectedEvents.includes(event))]:events;
  const dates = useRef<HTMLDivElement>(null);
  const lastEventIndex=Math.max(0,calendarDays.findLastIndex(entry=>scheduledDates.has(entry.value)));
  const selectDay = (next: number, alignToStart = false) => {
    const selected = Math.max(0, Math.min(lastEventIndex, next));
    setDay(selected);
    const rail = dates.current;
    const button = rail?.children[selected] as HTMLElement | undefined;
    if (rail && button) {
      const offset = alignToStart ? 0 : (rail.clientWidth - button.offsetWidth) / 2;
      rail.scrollTo({
        left: button.offsetLeft - offset,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  };
  return (
    <section
      id="home-news"
      className="px-4 pb-20 pt-8"
      style={{
        backgroundImage:
          "linear-gradient(to bottom,#f7fbff 0%,#fff 80%)",
      }}
    >
      <div className="mx-auto max-w-[720px]">
        <h2 className={`${heading} bg-linear-to-b from-[#005eff] to-[#001ea2] bg-clip-text text-center text-transparent`}>
          {copy.heading.title}
        </h2>
        <p className="mb-14 mt-6 px-3 text-center text-[17px] leading-[1.17] text-[#9eb7d0]">
          {copy.heading.description}
        </p>
        {items.map((item) => (
          <article
            key={item.id}
            className="mb-6 rounded-[30px] border border-[#9eb7d080] bg-[#f7f7f7] p-5 md:p-8"
          >
            <p className="mb-10 text-[16px] text-[#9eb7d0]">{item.category}</p>
            <h3 className="line-clamp-3 text-[29px] leading-[1.04] break-words [overflow-wrap:anywhere] tracking-[-.04em] text-[#0d5792] md:text-[38px]">
              {item.title}
            </h3>
            <p className="mb-12 mt-6 line-clamp-4 break-words [overflow-wrap:anywhere] text-[16px] leading-[1.15] text-[#27272a]">
              {item.description}
            </p>
            <MobilePill href={item.href} blueButton>
              {copy.discoverText}
            </MobilePill>
            <p className="mb-7 mt-6 text-[16px] text-[#9eb7d0]">{item.date}</p>
            <Image
              src={item.image}
              alt={item.title}
              width={720}
              height={620}
              sizes="(max-width:767px) 100vw,720px"
              className="aspect-[1/1.08] w-full rounded-[25px] object-cover md:aspect-[1.3]"
            />
          </article>
        ))}
        <div className="my-12 text-center">
          <MobilePill href={copy.viewAll.href}>{copy.viewAll.text}</MobilePill>
        </div>
        <h2 className={`${heading} mt-20 text-center text-[#0d5792]`}>
          {copy.eventsTitle}
        </h2>
        <div className="relative my-10 flex min-w-0 items-center gap-1">
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm text-[#005eff]">{new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(eventDates[day]))}</span>
          <button type="button" aria-label="Previous event date" disabled={day===0} onClick={() => selectDay(day - 1)} className="shrink-0 cursor-pointer p-2 text-3xl text-[#9eb7d0] disabled:cursor-default disabled:opacity-40">←</button>
          <div ref={dates} className="relative flex min-w-0 flex-1 gap-3 overflow-x-auto overflow-y-hidden py-2 [scrollbar-width:none] after:shrink-0 after:basis-[max(0px,calc(100%-70px))]" aria-label="Event date">
          {calendarDays.map(({value,day:calendarDay,label}, i) => (
            <button
              key={value}
              aria-pressed={day === i&&scheduledDates.has(value)}
              disabled={!scheduledDates.has(value)}
              aria-label={new Intl.DateTimeFormat(locale,{dateStyle:"full",timeZone:"UTC"}).format(new Date(value))}
              onClick={() => selectDay(i, true)}
              className={`flex cursor-pointer min-h-[90px] min-w-[58px] flex-col justify-center gap-2 rounded-2xl p-2 text-lg disabled:cursor-default ${day === i&&scheduledDates.has(value) ? `${blue} text-white` : "text-[#9eb7d0]"}`}
            >
              <span>{calendarDay}</span>
              <span>{label}</span>
            </button>
          ))}
          </div>
          <button type="button" aria-label="Next event date" disabled={day===lastEventIndex} onClick={() => selectDay(day + 1)} className="shrink-0 cursor-pointer p-2 text-3xl text-[#9eb7d0] disabled:cursor-default disabled:opacity-40">→</button>
        </div>
        {displayedEvents.map((event) => (
          <Link
            href={event.href}
            key={event.id}
            style={{ color: "#F7F7F7" }}
            className={`mb-4 flex items-center gap-4 rounded-[30px] p-5 text-white ${blue}`}
          >
            <Image
              src={eventContent.images[event.id]}
              width={150}
              height={150}
              alt="SEMPA trade show"
              sizes="150px"
              className="aspect-square w-[40%] rounded-[20px] object-cover"
            />
            <div className="min-w-0">
              <h3 className="text-[20px] leading-[1.04] md:text-[28px]">
                {event.title}
              </h3>
              <p className="mt-5 text-sm text-[#9eb7d0]">{event.date.split("-").reverse().join(".")}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function MobileTrust({
  logos,
}: {
  logos: { src: string; alt: string }[];
}) {
 const copy=useHomeContent().home_trust;
  return (
    <section id="global-trust" className="overflow-hidden bg-white pb-16 pt-12">
      <div className="relative mx-auto mb-8 w-full max-w-[680px] px-3">
        <Image
          data-mobile-trust-image
          src={copy.images.symbol}
          alt="SEMPA engineering trusted worldwide"
          width={1128}
          height={680}
          sizes="(max-width:767px) 100vw,680px"
          className="h-auto w-full object-contain"
        />
      </div>
      <h2 className={`${heading} bg-linear-to-b from-[#005eff] to-[#001ea2] bg-clip-text px-6 text-center text-transparent`}>
        {homeLines(copy.heading.title,["Proven Performance.","Global Trust."]).map((line,i)=><span key={i} className="block">{line}</span>)}
      </h2>
      <div aria-label="Trusted partners" className="mt-[14vw] overflow-hidden pb-6">
        <div className="mobile-trust-marquee flex w-max">
          {[0, 1].map(group => (
            <div key={group} aria-hidden={group === 1 ? true : undefined} className="flex shrink-0 items-center gap-[10vw] pr-[10vw]">
              {logos.map(logo => <Image key={logo.alt} src={logo.src} alt={group === 0 ? logo.alt : ""} width={180} height={110} sizes="20vw" className="h-[14vw] max-h-28 w-[20vw] max-w-[180px] shrink-0 object-contain" />)}
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes mobileTrustMarquee { to { transform: translateX(-50%); } }
        .mobile-trust-marquee { animation: mobileTrustMarquee 28s linear infinite; will-change: transform; }
        @media (prefers-reduced-motion: reduce) { .mobile-trust-marquee { animation: none; } }
      `}</style>
    </section>
  );
}
