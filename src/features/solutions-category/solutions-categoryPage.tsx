"use client";
import { solutionHref } from "@/features/solutions-detail/solutions";
import RelatedProducts from "@/components/related-products/RelatedProducts";
import Link from "next/link";
import ViewAllButton from "@/components/ui/ViewAllButton";
import NewsletterSubscription from "@/components/newsletter/NewsletterSubscription";
import useScrollReveal from "@/components/ui/useScrollReveal";
import useViewportVideo from "@/components/media/useViewportVideo";
import { useRef } from "react";
import { FiArrowDownRight } from "react-icons/fi";

const categoryDescription =
  "Developing sustainable solutions and creating integrated systems is our area of expertise.";
type CategoryLink = {
  title: string;
  href: string;
};
type SolutionCategory = {
  id: string;
  title: string[];
  videoSrc: string;
  href: string;
  subcategories: CategoryLink[];
};
const solutionCategories: SolutionCategory[] = [
  {
    id: "special-area",
    title: ["SPECIAL AREA"],
    videoSrc: "/solutions-category/solutions-detail-special-area.webm",
    href: solutionHref("industry"),
    subcategories: [
      { title: "Industry", href: solutionHref("industry") },
      { title: "Snowmaking", href: solutionHref("snowmaking") },
      { title: "Mining", href: solutionHref("mining") },
      { title: "Offshore", href: solutionHref("offshore") },
    ],
  },
  {
    id: "infrastructure",
    title: ["INFRASTRUCTURE", "SUPERSTRUCTURE"],
    videoSrc: "/solutions-category/solutions-detail-infrastructure.webm",
    href: solutionHref("construction-sites"),
    subcategories: [
      { title: "Construction Sites", href: solutionHref("construction-sites") },
      { title: "Transport", href: solutionHref("transport") },
      { title: "Civil Construction", href: solutionHref("civil-construction") },
      { title: "Road Construction Sites", href: solutionHref("road-construction-sites") },
    ],
  },
  {
    id: "wastewater",
    title: ["WASTEWATER", "MANAGEMENT"],
    videoSrc: "/solutions-category/solutions-detail-wastewater.webm",
    href: solutionHref("wastewater"),
    subcategories: [],
  },
  {
    id: "agriculture",
    title: ["AGRICULTURE"],
    videoSrc: "/solutions-category/solutions-detail-agriculture.webm",
    href: solutionHref("agriculture"),
    subcategories: [],
  },
];
function CategoryBackgroundVideo({ source }: { source: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useViewportVideo(videoRef);
  const firstVideo = source === solutionCategories[0].videoSrc;
  return (
    <video
      ref={videoRef}
      className="category-background-video [.solutions-category-page_&]:[position:absolute] [.solutions-category-page_&]:[top:0] [.solutions-category-page_&]:[right:0] [.solutions-category-page_&]:[bottom:0] [.solutions-category-page_&]:[left:0] [.solutions-category-page_&]:[z-index:-2] [.solutions-category-page_&]:[width:100%] [.solutions-category-page_&]:[height:100%] [.solutions-category-page_&]:[object-fit:cover] [.solutions-category-page_&]:[object-position:center] [.solutions-category-page_&]:[pointer-events:none] max-md:[.solutions-category-page_&]:[object-position:70%_center]"
      autoPlay={firstVideo}
      muted
      loop
      playsInline
      poster={source.replace(/\.webm$/, "-poster.webp")}
      preload={firstVideo ? "auto" : "none"}
      disablePictureInPicture
      disableRemotePlayback
      tabIndex={-1}
      aria-hidden="true"
    >
      <source
        src={firstVideo ? source : undefined}
        data-video-src={firstVideo ? undefined : source}
        type="video/webm"
      />
    </video>
  );
}
function CategoryViewAll({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  const appearance = {
    width: "calc(140 * var(--category-unit))",
    height: "var(--category-view-height)",
    fontSize: "calc(15 * var(--category-unit))",
    className:
      "category-view-all z-2 mt-6 min-h-11 self-start cursor-pointer [--category-view-height:44px] md:absolute md:top-[calc(32*var(--category-unit))] md:right-[calc(32*var(--category-unit))] md:mt-0 md:min-h-0 md:[--category-view-height:calc(43*var(--category-unit))]",
  };
  return (
    <ViewAllButton
      {...appearance}
      href={href}
      aria-label={`View all ${title}`}
    />
  );
}
function CategorySubLink({ link }: { link: CategoryLink }) {
  const content = (
    <>
      <span
        className="category-sub-orb [.solutions-category-page_&]:[display:grid]! [.solutions-category-page_&]:[place-items:center] [.solutions-category-page_&]:[flex-shrink:0] [.solutions-category-page_&]:[width:calc(28_*_var(--category-unit))] [.solutions-category-page_&]:[height:calc(28_*_var(--category-unit))] [.solutions-category-page_&]:[border:0.5px_solid_#eaf2ff] [.solutions-category-page_&]:[border-radius:50%] [.solutions-category-page_&]:[background:linear-gradient(135deg,_#4e91ff,_#004bdc)] [.solutions-category-page_&]:[box-shadow:0_0_calc(18_*_var(--category-unit))_calc(6_*_var(--category-unit))_#005eff33,_inset_0_1px_2px_#ffffff99] [.solutions-category-page_&]:[color:#fff]! [.solutions-category-page_&_svg]:[width:70%] [.solutions-category-page_&_svg]:[height:70%]"
        aria-hidden="true"
      >
        <FiArrowDownRight
          strokeWidth={3.2}
          className="origin-center transition-transform duration-300 group-hover/subcategory:-rotate-45 group-focus-visible/subcategory:-rotate-45 motion-reduce:transition-none"
        />
      </span>
      <span>{link.title}</span>
    </>
  );
  return link.href ? (
    <Link
      className="group/subcategory category-sub-link [.solutions-category-page_&:disabled]:[cursor:not-allowed] [.solutions-category-page_&]:[display:inline-flex]! [.solutions-category-page_&]:[align-items:center] [.solutions-category-page_&]:[gap:calc(9_*_var(--category-unit))] [.solutions-category-page_&]:[padding-top:calc(5_*_var(--category-unit))] [.solutions-category-page_&]:[padding-right:calc(12_*_var(--category-unit))] [.solutions-category-page_&]:[padding-bottom:calc(5_*_var(--category-unit))] [.solutions-category-page_&]:[padding-left:calc(5_*_var(--category-unit))] [.solutions-category-page_&]:[border:0.5px_solid_#ffffff59] [.solutions-category-page_&]:[border-radius:999px] [.solutions-category-page_&]:[background:#ffffff26] [.solutions-category-page_&]:[color:#005eff]! [.solutions-category-page_&]:[font-style:inherit] [.solutions-category-page_&]:[font-variant:inherit] [.solutions-category-page_&]:[font-weight:inherit]! [.solutions-category-page_&]:[font-stretch:inherit]! [.solutions-category-page_&]:[font-size:calc(14_*_var(--category-unit))]! [.solutions-category-page_&]:[line-height:1.12]! [.solutions-category-page_&]:[font-family:inherit]! [.solutions-category-page_&]:[font-feature-settings:inherit] [.solutions-category-page_&]:[font-variation-settings:inherit]! [.solutions-category-page_&]:[text-decoration:none]! [.solutions-category-page_&]:[cursor:pointer] max-md:[.solutions-category-page_&]:[font-size:15px]! max-md:[.solutions-category-page_&]:[padding-right:16px]"
      href={link.href}
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      className="group/subcategory category-sub-link [.solutions-category-page_&:disabled]:[cursor:not-allowed] [.solutions-category-page_&]:[display:inline-flex]! [.solutions-category-page_&]:[align-items:center] [.solutions-category-page_&]:[gap:calc(9_*_var(--category-unit))] [.solutions-category-page_&]:[padding-top:calc(5_*_var(--category-unit))] [.solutions-category-page_&]:[padding-right:calc(12_*_var(--category-unit))] [.solutions-category-page_&]:[padding-bottom:calc(5_*_var(--category-unit))] [.solutions-category-page_&]:[padding-left:calc(5_*_var(--category-unit))] [.solutions-category-page_&]:[border:0.5px_solid_#ffffff59] [.solutions-category-page_&]:[border-radius:999px] [.solutions-category-page_&]:[background:#ffffff26] [.solutions-category-page_&]:[color:#005eff]! [.solutions-category-page_&]:[font-style:inherit] [.solutions-category-page_&]:[font-variant:inherit] [.solutions-category-page_&]:[font-weight:inherit]! [.solutions-category-page_&]:[font-stretch:inherit]! [.solutions-category-page_&]:[font-size:calc(14_*_var(--category-unit))]! [.solutions-category-page_&]:[line-height:1.12]! [.solutions-category-page_&]:[font-family:inherit]! [.solutions-category-page_&]:[font-feature-settings:inherit] [.solutions-category-page_&]:[font-variation-settings:inherit]! [.solutions-category-page_&]:[text-decoration:none]! [.solutions-category-page_&]:[cursor:pointer] max-md:[.solutions-category-page_&]:[font-size:15px]! max-md:[.solutions-category-page_&]:[padding-right:16px]"
      disabled
      title="Detail page not available yet"
    >
      {content}
    </button>
  );
}
function SolutionCategoryCard({ category }: { category: SolutionCategory }) {
  return (
    <section
      className="solution-category-card [.solutions-category-page_&]:[position:relative] [.solutions-category-page_&]:[isolation:isolate] [.solutions-category-page_&]:[overflow:hidden] [.solutions-category-page_&]:[min-height:calc(490_*_var(--category-unit))] [.solutions-category-page_&]:[border:0.5px_solid_#ffffffb3] [.solutions-category-page_&]:[border-radius:calc(30_*_var(--category-unit))] [.solutions-category-page_&]:[background:#f7f7f7] [.solutions-category-page_&]:[box-shadow:0_calc(15_*_var(--category-unit))_calc(40_*_var(--category-unit))_#005eff0d]"
      aria-labelledby={`category-title-${category.id}`}
    >
      <CategoryBackgroundVideo source={category.videoSrc} />
      <div
        className="category-video-fade [.solutions-category-page_&]:[position:absolute] [.solutions-category-page_&]:[top:0] [.solutions-category-page_&]:[right:0] [.solutions-category-page_&]:[bottom:0] [.solutions-category-page_&]:[left:0] [.solutions-category-page_&]:[z-index:-1] [.solutions-category-page_&]:[pointer-events:none] [.solutions-category-page_&]:[background:linear-gradient(90deg,_#f7f7f7_0%,_#f7f7f7fa_24%,_#f7f7f7c7_43%,_#f7f7f71f_68%,_#ffffff00_100%)] max-md:[.solutions-category-page_&]:[background:linear-gradient(180deg,_#f7f7f7f2_0%,_#f7f7f7cc_30%,_#f7f7f74d_58%,_#f7f7f70d_100%),_linear-gradient(90deg,_#f7f7f7b3,_#f7f7f726_70%,_transparent)]"
        aria-hidden="true"
      />
      <div className="category-card-content [.solutions-category-page_&]:[display:flex]! [.solutions-category-page_&]:[flex-direction:column] [.solutions-category-page_&]:[justify-content:space-between] [.solutions-category-page_&]:[gap:calc(50_*_var(--category-unit))] [.solutions-category-page_&]:[min-height:calc(490_*_var(--category-unit))] [.solutions-category-page_&]:[padding-top:calc(70_*_var(--category-unit))] [.solutions-category-page_&]:[padding-right:calc(67_*_var(--category-unit))] [.solutions-category-page_&]:[padding-bottom:calc(85_*_var(--category-unit))] [.solutions-category-page_&]:[padding-left:calc(67_*_var(--category-unit))] max-xl:[.solutions-category-page_&]:[padding-left:40px] max-xl:[.solutions-category-page_&]:[padding-right:40px] max-md:[.solutions-category-page_&]:[min-height:580px] max-md:[.solutions-category-page_&]:[padding-top:40px] max-md:[.solutions-category-page_&]:[padding-right:24px] max-md:[.solutions-category-page_&]:[padding-bottom:32px] max-md:[.solutions-category-page_&]:[padding-left:24px] max-md:[.solutions-category-page_&]:[justify-content:flex-start] max-md:[.solutions-category-page_&]:[gap:0]">
        <div className="category-card-copy [.solutions-category-page_&]:[max-width:calc(400_*_var(--category-unit))] [.solutions-category-page_&_h2]:[margin-top:0] [.solutions-category-page_&_h2]:[margin-right:0] [.solutions-category-page_&_h2]:[margin-bottom:0] [.solutions-category-page_&_h2]:[margin-left:0] [.solutions-category-page_&_h2]:[font-size:calc(25_*_var(--category-unit))]! [.solutions-category-page_&_h2]:[font-weight:540]! [.solutions-category-page_&_h2]:[font-variation-settings:'wght'_540,_'wdth'_125]! [.solutions-category-page_&_h2]:[line-height:1.12]! [.solutions-category-page_&_h2]:[letter-spacing:0] [.solutions-category-page_&_h2]:[color:transparent]! [.solutions-category-page_&_h2]:[background-image:linear-gradient(90deg,_#005eff,_#001ea2)] [.solutions-category-page_&_h2]:[background-clip:text] [.solutions-category-page_&_h2]:[-webkit-background-clip:text] [.solutions-category-page_&_h2_span]:[display:block]! [.solutions-category-page_&_p]:[width:calc(346_*_var(--category-unit))] [.solutions-category-page_&_p]:[max-width:100%] [.solutions-category-page_&_p]:[margin-top:calc(26_*_var(--category-unit))] [.solutions-category-page_&_p]:[margin-right:0] [.solutions-category-page_&_p]:[margin-bottom:0] [.solutions-category-page_&_p]:[margin-left:0] [.solutions-category-page_&_p]:[color:#000]! [.solutions-category-page_&_p]:[font-size:calc(15_*_var(--category-unit))]! [.solutions-category-page_&_p]:[line-height:1]! [.solutions-category-page_&_p]:[letter-spacing:-0.04em] max-md:[.solutions-category-page_&_h2]:[font-size:clamp(20px,_6.4vw,_25px)]! max-md:[.solutions-category-page_&_p]:[margin-top:14px] max-md:[.solutions-category-page_&_p]:[line-height:1.07]!">
          <h2 id={`category-title-${category.id}`}>
            {category.title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p>{categoryDescription}</p>
        </div>
        <CategoryViewAll
          href={category.href}
          title={category.title.join(" ")}
        />
        {category.subcategories.length > 0 && (
          <div className="category-sub-links [.solutions-category-page_&]:[display:flex]! [.solutions-category-page_&]:[flex-wrap:wrap] [.solutions-category-page_&]:[gap:calc(12_*_var(--category-unit))] max-md:[.solutions-category-page_&]:[flex-direction:column] max-md:[.solutions-category-page_&]:[align-items:flex-start] max-md:[.solutions-category-page_&]:[gap:12px] max-md:[.solutions-category-page_&]:[margin-top:auto] max-md:[.solutions-category-page_&]:[padding-top:36px]">
            {category.subcategories.map((link) => (
              <CategorySubLink key={link.title} link={link} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
export default function SolutionsCategoryPage() {
  const pageRef = useScrollReveal(
    ".category-card-copy, .category-view-all, .category-sub-links, .category-related-header, .category-product-viewport, [data-category-newsletter]",
  );
  return (
    <main
      ref={pageRef}
      data-header-underlay
      className="-mt-[var(--site-header-height,97px)] solutions-category-page overflow-x-clip font-sans [--category-unit:clamp(0.833333px,_0.0694444444vw,_1.777778px)] [width:100%] [padding-top:calc(80_*_var(--category-unit))] [padding-right:24px] [padding-bottom:calc(110_*_var(--category-unit))] [padding-left:24px] [background:linear-gradient(180deg,_#fff_0%,_#ffffff00_30%),_radial-gradient(ellipse_at_8%_85%,_#d1e7ff99,_transparent_65%),_radial-gradient(ellipse_at_60%_35%,_#e3f1ff66,_transparent_65%),_linear-gradient(110deg,_#f0f7ff,_#fff_75%)] [&_button:focus-visible]:[outline:2px_solid_#005eff] [&_button:focus-visible]:[outline-offset:3px] [&_a:focus-visible]:[outline:2px_solid_#005eff] [&_a:focus-visible]:[outline-offset:3px] max-xl:[--category-unit:1px] max-xl:[padding-top:64px] max-xl:[padding-bottom:80px] max-md:[padding-top:48px] max-md:[padding-right:10px] max-md:[padding-bottom:80px] max-md:[padding-left:10px] motion-reduce:[&_*]:[transition:none]! [font-weight:410]! [font-stretch:125%]! [font-variation-settings:'wght'_410,_'wdth'_125]! [font-optical-sizing:auto]"
    >
      <div
        data-header-spacer
        aria-hidden="true"
        className="h-[var(--site-header-height,97px)] shrink-0"
      />
      <div className="solutions-category-inner [.solutions-category-page_&]:[width:100%] [.solutions-category-page_&]:[max-width:calc(1200_*_var(--category-unit))] [.solutions-category-page_&]:[margin-left:auto] [.solutions-category-page_&]:[margin-right:auto]">
        <div className="solutions-category-cards [.solutions-category-page_&]:[display:grid]! [.solutions-category-page_&]:[gap:calc(45_*_var(--category-unit))]">
          {solutionCategories.map((category) => (
            <SolutionCategoryCard key={category.id} category={category} />
          ))}
        </div>
        <RelatedProducts title={<>Related Other<br />Products</>} />
        <div data-category-newsletter>
          <NewsletterSubscription scaled requireValidInput />
        </div>
      </div>
    </main>
  );
}

// Tailwind presets retain marker classes used by animation and carousel selectors.
