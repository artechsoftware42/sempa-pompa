"use client";

import Image from "next/image";
import {useBlog,blogCard,blogUi} from "./BlogData";
import {BLOG_PAGE_SIZE,orderedBlogs,blogHashtag} from "@/lib/content/blog";
import ViewAllButton from "@/components/ui/ViewAllButton";
import { FiArrowLeft,FiArrowRight } from "react-icons/fi";
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import NewsletterSubscription from "@/components/newsletter/NewsletterSubscription";
import useRepeatingTitle from "@/components/ui/useRepeatingTitle";
// Tailwind classes stay next to the component; marker classes scope descendant variants.
const styles = {
  page: "tw-blog-page [--blog-unit:clamp(0.833333px,_0.0694444444vw,_1.777778px)] w-full [padding:calc(60_*_var(--blog-unit))_24px_calc(115_*_var(--blog-unit))] [background:radial-gradient(ellipse_at_88%_8%,_#c9e3ff80,_transparent_65%),_radial-gradient(ellipse_at_20%_65%,_#d6ebff70,_transparent_68%),_linear-gradient(110deg,_#eaf5ff,_#ddeeff_58%,_#d0e7ff)] [font-weight:410] [font-stretch:125%] [font-variation-settings:'wght'_410,_'wdth'_125] [letter-spacing:-0.04em] [color:#27272a]! [@media(width<1200px)]:[--blog-unit:1px] [@media(width<768px)]:[html:has(&)]:[overflow-x:clip] [@media(width<768px)]:[body:has(&)]:[overflow-x:clip] [@media(width<768px)]:[padding:40px_20px_80px]",
  inner:
    "tw-blog-inner w-full [max-width:calc(1200_*_var(--blog-unit))] [margin-inline:auto]",
  statistics:
    "tw-blog-statistics flex items-center justify-between [gap:calc(35_*_var(--blog-unit))] [width:calc(541_*_var(--blog-unit))] max-w-full [min-height:calc(58_*_var(--blog-unit))] [margin:0_auto] [padding:calc(11_*_var(--blog-unit))_calc(25_*_var(--blog-unit))] [border-radius:calc(15_*_var(--blog-unit))] [background:#f7f7f7] [@media(width<768px)]:justify-between [@media(width<768px)]:[gap:10px] [@media(width<768px)]:[padding:14px_12px]",
  statistic:
    "tw-blog-statistic flex items-center [gap:calc(10_*_var(--blog-unit))] whitespace-nowrap [&_dd]:[order:-1] [&_dd]:m-0 [&_dd]:[font-size:calc(36_*_var(--blog-unit))]! [&_dd]:[line-height:1]! [&_dt]:[font-size:calc(15_*_var(--blog-unit))]! [&_dt]:[line-height:1]! [&_dt]:[color:#005eff]! [@media(width<768px)]:flex-col [@media(width<768px)]:items-center [@media(width<768px)]:[gap:6px] [@media(width<768px)]:[&_dd]:[font-size:28px]! [@media(width<768px)]:[&_dt]:[font-size:12px]!",
  introduction:
    "tw-blog-introduction [margin-top:calc(90_*_var(--blog-unit))] text-center [&_h1]:m-0 [&_h1]:[font-size:calc(50_*_var(--blog-unit))]! [&_h1]:[font-weight:410] [&_h1]:[line-height:1]! [&_h1]:[color:#0d5792]! [&_>_p]:[max-width:calc(870_*_var(--blog-unit))] [&_>_p]:[margin:calc(25_*_var(--blog-unit))_auto_0] [&_>_p]:[font-size:calc(15_*_var(--blog-unit))]! [&_>_p]:[line-height:1]! [@media(width<1200px)]:[&_h1]:[font-size:clamp(32px,_4.2vw,_50px)]! [@media(width<1200px)]:[&_>_p]:[line-height:1.2]! [@media(width<768px)]:[margin-top:56px] [@media(width<768px)]:[&_h1]:[font-size:clamp(28px,_8vw,_42px)]! [@media(width<768px)]:[&_h1]:[line-height:1.07]! [@media(width<768px)]:[&_>_p]:[margin-top:22px] [@media(width<768px)]:[&_>_p]:[font-size:14px]!",
  hashtags:
    "tw-blog-hashtags flex flex-wrap justify-center [gap:calc(20_*_var(--blog-unit))] [margin:calc(32_*_var(--blog-unit))_0_0] p-0 list-none [font-size:calc(15_*_var(--blog-unit))]! [line-height:1.12]! [@media(width<768px)]:[gap:12px_16px] [@media(width<768px)]:[font-size:12px]! [@media(width<768px)]:[margin-top:24px] [@media(width<768px)]:[overflow-wrap:anywhere]",
  posts:
    "tw-blog-posts w-full [max-width:1200px] [margin-inline:auto] grid [gap:calc(20_*_var(--blog-unit))] [margin-top:calc(48_*_var(--blog-unit))] [@media(width<768px)]:[max-width:calc(100%_-_24px)] [@media(width<768px)]:[margin-top:32px] [@media(width<768px)]:[gap:24px]",
  card: "tw-blog-card flex items-start [gap:44px] min-w-0 [min-height:249px] [padding:12px] [border-radius:30px] [background:#f7f7f7] [@media(width<1200px)]:[gap:24px] [@media(width<768px)]:flex-col [@media(width<768px)]:items-stretch [@media(width<768px)]:[gap:32px] [@media(width<768px)]:min-h-0 [@media(width<768px)]:[padding:32px_18px_22px] [@media(width<768px)]:[&.tw-blog-mobileHidden]:hidden",
  cardMedia:
    "tw-blog-cardMedia relative [flex:0_0_350px] shrink-0 [width:350px] [height:225px] [@media(width<768px)]:flex-none [@media(width<768px)]:w-full [@media(width<768px)]:h-auto [@media(width<768px)]:[aspect-ratio:350_/_225]",
  photoFrame:
    "tw-blog-photoFrame relative w-full h-full overflow-hidden [border-radius:30px] [background:#ededed]",
  photo: "tw-blog-photo object-cover object-center [filter:grayscale(1)]",
  logo: "tw-blog-logo pointer-events-none absolute z-10 [left:0] [bottom:-8px] [width:46px] h-auto [@media(width<768px)]:[left:0] [@media(width<768px)]:[bottom:-8px]",
  cardContent:
    "tw-blog-cardContent flex flex-1 min-w-0 flex-col items-start [gap:16px] [padding:8px_12px_8px_0] [&_h2]:m-0 [&_h2]:[font-size:15px]! [&_h2]:[font-weight:540] [&_h2]:[font-variation-settings:'wght'_540,_'wdth'_125] [&_h2]:[line-height:1.3]! [&_time]:[font-size:12px]! [&_time]:[line-height:1.2]! [&_time]:[color:#9eb7d0]! [@media(width<768px)]:[gap:24px] [@media(width<768px)]:p-0 [@media(width<768px)]:[&_h2]:[font-size:16px]! [@media(width<768px)]:[&_h2]:[line-height:1.07]!",
  excerpt:
    "tw-blog-excerpt [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden m-0 [font-size:12px]! [line-height:1.4]! max-md:text-[13px]! max-md:leading-[1.12]!",
  newsletter:
    "tw-blog-newsletter [--newsletter-spacing-unit:1.5px] w-full [max-width:1200px] [margin-inline:auto] [@media(width<768px)]:[padding-top:16px]",
  loadMore:
    "tw-blog-loadMore hidden [@media(width<768px)]:flex [@media(width<768px)]:[width:170px] [@media(width<768px)]:[margin:40px_auto_0]",
  mobileStatus: "tw-blog-mobileStatus hidden [@media(width<768px)]:block",
  desktopBreak: "tw-blog-desktopBreak [@media(width<768px)]:hidden",
  mobileHidden: "tw-blog-mobileHidden",
} as const;
// Same independent, repeatable scroll reveal pattern used on AboutUsPage.
// Animating transform + opacity keeps the existing layout and measurements intact.
type RevealDirection = "up" | "left" | "right";

const revealVariants: Variants = {
  hidden: ({
    direction = "up",
    reduced = false,
  }: {
    direction?: RevealDirection;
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
  direction: RevealDirection = "up",
  delay = 0,
  reduced = false,
  amount = 0.28,
) {
  return {
    variants: revealVariants,
    custom: { direction, reduced },
    initial: "hidden" as const,
    whileInView: "visible" as const,
    viewport: { once: false, amount, margin: "0px 0px -10% 0px" },
    transition: {
      duration: reduced ? 0 : 0.95,
      delay: reduced ? 0 : delay,
      ease: [0.25, 0.85, 0.3, 1] as [number, number, number, number],
    },
  };
}

// Based on SmartPump.tsx: frosted pill, 650ms circular slide and text slide.
// The orb remains at the right end until hover or keyboard focus.
export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  image: string;
};
export type BlogStatistics = {
  totalPosts: number;
  totalCategories: number;
  currentPage: number;
  totalPages: number;
};
function BlogStats({ statistics }: { statistics: BlogStatistics }) {
  const {content}=useBlog();
  const groups = [
    { value: statistics.totalPosts, label: content.blog_hero.labels.totalPosts },
    { value: statistics.totalCategories, label: content.blog_hero.labels.categories },
    {
      value: `${statistics.currentPage}/${statistics.totalPages}`,
      label: content.blog_hero.labels.page,
    },
  ];
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.dl
      {...reveal("up", 0, reduced, 0.16)}
      className={styles.statistics}
      aria-label="Blog statistics"
    >
      {groups.map(({ value, label },index) => (
        <div className={styles.statistic} key={index}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </motion.dl>
  );
}
export function BlogCard({
  post,
  first = false,
  mobileHidden = false,
  index = 0,
}: {
  post: BlogPost;
  first?: boolean;
  mobileHidden?: boolean;
  index?: number;
}) {
  const {content}=useBlog();
  const reduced = useReducedMotion() ?? false;
  const [year, month, day] = post.date.split("-");
  return (
    <motion.article
      {...reveal(index % 2 === 0 ? "left" : "right", 0, reduced, 0.22)}
      className={`${styles.card}${mobileHidden ? ` ${styles.mobileHidden}` : ""}`}
      data-blog-id={post.id}
      aria-labelledby={`blog-post-${post.id}`}
    >
      <div className={styles.cardMedia}>
        <div className={styles.photoFrame}>
          <Image
            src={post.image}
            unoptimized
            alt="Sempa pumps on display at an industrial exhibition"
            fill
            sizes="(min-width: 768px) 350px, calc(100vw - 100px)"
            preload={first}
            className={styles.photo}
          />
        </div>
        <Image
          src="/blog/sempa-icon.png"
          alt="Sempa"
          width={192}
          height={128}
          sizes="60px"
          className={styles.logo}
        />
      </div>
      <div className={styles.cardContent}>
        <h2 id={`blog-post-${post.id}`}>{post.title}</h2>
        <p className={styles.excerpt}>{post.description}</p>
        <time dateTime={post.date}>
          {day}/{month}/{year}
        </time>
        <ViewAllButton label={content.blog_common.viewAll.text} href={`/blog-detail?slug=${encodeURIComponent(post.slug)}`} />
      </div>
    </motion.article>
  );
}
export default function BlogPage() {
  const {content,locale}=useBlog(),ui=blogUi[locale];
  const [selection,setSelection]=useState({category:"",page:1});
  const all=orderedBlogs(content.blog_articles.articles),categories=content.blog_categories.categories,filtered=selection.category?all.filter(article=>article.categoryIds.includes(selection.category)):all;
  const totalPages=Math.max(1,Math.ceil(filtered.length/BLOG_PAGE_SIZE)),currentPage=Math.min(selection.page,totalPages),posts=filtered.slice((currentPage-1)*BLOG_PAGE_SIZE,currentPage*BLOG_PAGE_SIZE).map(article=>blogCard(article,content));
  const previousPage = useRef(currentPage);
  useLayoutEffect(() => {
    if (previousPage.current === currentPage) return;
    previousPage.current = currentPage;
    window.dispatchEvent(new CustomEvent("sempa:scene-scroll-reset", { detail: { top: 0 } }));
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [currentPage]);
  const statistics={totalPosts:all.length,totalCategories:categories.length,currentPage,totalPages},blogTitle=content.blog_hero.heading.title,blogTitleWords=Array.from(blogTitle.matchAll(/\S+/g));
  const reduced = useReducedMotion() ?? false;
  const headingRef = useRepeatingTitle(1550);
  return (
    <main
      data-header-underlay
      className={`-mt-[var(--site-header-height,97px)] ${styles.page} overflow-x-clip font-sans`}
    >
      <div
        data-header-spacer
        aria-hidden="true"
        className="h-[var(--site-header-height,97px)] shrink-0"
      />
      <div className={styles.inner}>
        <BlogStats statistics={statistics} />
        <header className={styles.introduction}>
          <motion.div {...reveal("up", 0.06, reduced, 0.15)}>
            <h1 ref={headingRef} aria-label={blogTitle}>
              <span aria-hidden="true">
                {blogTitleWords.map(({ 0: word, index }) => (
                  <span key={String(index)+word}>
                    {index > 0 && " "}
                    <span className="inline-block whitespace-nowrap">
                      {Array.from(word, (letter, letterIndex) => (
                        <span
                          key={letterIndex}
                          className="blog-title-letter inline-block"
                          style={{
                            animationDelay: `${(index + letterIndex) * 24}ms`,
                          }}
                        >
                          {letter}
                        </span>
                      ))}
                    </span>
                  </span>
                ))}
              </span>
            </h1>
          </motion.div>
          <style jsx>{`
            @media (prefers-reduced-motion: no-preference) {
              [data-title-revealing] .blog-title-letter {
                animation: blog-title-wave 850ms both;
              }
            }
            @keyframes blog-title-wave {
              0% {
                opacity: 0;
                transform: translateY(-0.85em);
                animation-timing-function: cubic-bezier(0.2, 0.65, 0.3, 1);
              }
              72% {
                opacity: 1;
                transform: translateY(0.045em);
                animation-timing-function: ease-out;
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}</style>
          <motion.p {...reveal("up", 0.08, reduced, 0.18)}>
            {content.blog_hero.heading.description}
          </motion.p>
          <motion.ul
            {...reveal("up", 0.12, reduced, 0.18)}
            className={styles.hashtags}
            aria-label="Blog topics"
          >
            {categories.map(category=><li key={category.id}><button type="button" aria-pressed={selection.category===category.id} onClick={()=>setSelection({category:selection.category===category.id?"":category.id,page:1})} className="cursor-pointer rounded-full px-2 py-1 text-[#0d5792] transition-colors aria-pressed:bg-[#005eff] aria-pressed:text-white">{blogHashtag(category.title)}</button></li>)}
          </motion.ul>
        </header>
        <div
          id="blog-articles"
          className={styles.posts}
          aria-label="Blog articles"
        >
          {posts.map((post, index) => (
            <BlogCard
              key={post.id}
              post={post}
              first={index === 0}
              index={index}
            />
          ))}
        </div>
        {!posts.length&&<p role="status" className="my-10 text-center text-sm text-[#0d5792]">{ui.empty}</p>}
        {totalPages>1&&<nav aria-label="Blog pagination" className="my-10 flex items-center justify-center gap-6 text-[#0d5792]"><button type="button" aria-label={ui.previous} disabled={currentPage<=1} onClick={()=>setSelection(previous=>({...previous,page:currentPage-1}))} className="cursor-pointer rounded-full bg-white/70 p-3 disabled:cursor-not-allowed disabled:opacity-30"><FiArrowLeft size={22}/></button><span aria-live="polite">{currentPage}/{totalPages}</span><button type="button" aria-label={ui.next} disabled={currentPage>=totalPages} onClick={()=>setSelection(previous=>({...previous,page:currentPage+1}))} className="cursor-pointer rounded-full bg-white/70 p-3 disabled:cursor-not-allowed disabled:opacity-30"><FiArrowRight size={22}/></button></nav>}
        <motion.div
          {...reveal("up", 0, reduced, 0.12)}
          className={styles.newsletter}
        >
          <NewsletterSubscription />
        </motion.div>
      </div>
    </main>
  );
}
