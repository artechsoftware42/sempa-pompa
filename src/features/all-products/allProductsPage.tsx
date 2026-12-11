"use client";
import {usePageContentLayout} from "@/hooks/usePageContentLayout";

import {useProductData,useCatalogProducts} from "@/features/products/ProductData";
import {catalogProductHref,PRODUCT_DEFAULTS} from "@/lib/content/products";
import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import Link from "@/components/routing/SiteLink";
import {
  useId,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { FiArrowUpRight, FiCheck, FiSliders, FiX } from "react-icons/fi";
import {
  JoinSempaGlobal,
  CatalogSolutions,
} from "@/components/catalog/CatalogSections";
import NewsletterSubscription from "@/components/newsletter/NewsletterSubscription";
import RobotHand from "@/components/robot-hand/RobotHand";
const ASSETS="/all-products";
// Matches the scroll reveal behaviour of AboutUsPage.
// Each element has its own viewport observer so animations do not finish early.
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
  amount = 0.38,
) {
  return {
    variants: revealVariants,
    custom: { direction, reduced },
    initial: "hidden" as const,
    whileInView: "visible" as const,
    viewport: { once: false, amount, margin: "0px 0px -14% 0px" },
    transition: {
      duration: reduced ? 0 : 0.95,
      delay: reduced ? 0 : delay,
      ease: [0.25, 0.85, 0.3, 1] as [number, number, number, number],
    },
  };
}

function FilterGroup({
  title,
  values,
  selected,
  onToggle,
}: {
  title: string;
  values: {id:string;title:string}[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.fieldset {...reveal("left", 0, reduced, 0.18)}>
      <legend
        className="
          mb-4 text-[15px]
          font-[540]
          text-[#0d5792]
        "
      >
        {title}
      </legend>
      <div className="space-y-3">
        {values.map((value) => (
          <label
            key={value.id}
            className="
              flex cursor-pointer
              items-start gap-2.5
              text-[12px]
              leading-[1.15]
              text-[#27272a]
            "
          >
            <span className="relative mt-px size-[19px] shrink-0">
              <input
                type="checkbox"
                checked={selected.includes(value.id)}
                onChange={() => onToggle(value.id)}
                className="
                  peer size-full cursor-pointer
                  appearance-none rounded-[3px]
                  border border-transparent
                  bg-[#f4f6f7]
                  checked:border-[#005eff]
                  checked:bg-[#005eff]
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#005eff]
                "
              />
              <FiCheck
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute inset-0 m-auto
                  size-3.5 text-white
                  opacity-0
                  peer-checked:opacity-100
                "
              />
            </span>
            <span className="pt-0.5">{value.title}</span>
          </label>
        ))}
      </div>
    </motion.fieldset>
  );
}
export default function AllProductsPage({
  initialSeries,
  initialApplication,
}: {
  initialSeries?: string;
  initialApplication?: string;
} = {}) {
 usePageContentLayout("all-products");

  const {value,locale}=useProductData(),PRODUCTS=useCatalogProducts(),SERIES=value.product_series.series,APPLICATIONS=value.product_applications.applications,copy=value.catalog_hero;
  const [series, setSeries] = useState<string[]>(() =>
    SERIES.filter(item=>item.id===initialSeries||item.title===initialSeries||PRODUCT_DEFAULTS.en.product_series.series.find(peer=>peer.id===item.id)?.title===initialSeries).map(item=>item.id),
  );
  const [applications, setApplications] = useState<string[]>(() =>
    APPLICATIONS.filter(item=>item.id===initialApplication||item.title===initialApplication||PRODUCT_DEFAULTS.en.product_applications.applications.find(peer=>peer.id===item.id)?.title===initialApplication||item.id==="agricultural-irrigation"&&initialApplication==="Agricultural Irrigation Drainage"||item.id==="fire-extinguishing"&&initialApplication==="Fire extinguishing").map(item=>item.id),
  );
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const filterId = useId();
  const searchId = useId();
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase(locale);
    return PRODUCTS.filter((product) => {
      const matchesSeries = !series.length || series.includes(product.seriesId);
      const matchesApplication =
        !applications.length ||
        applications.some((value) => product.applications.includes(value));
      const matchesSearch =
        !search ||
        `${product.name} ${product.description}`
          .toLocaleLowerCase(locale)
          .includes(search);
      return matchesSeries && matchesApplication && matchesSearch;
    });
  }, [series, applications, query, PRODUCTS,locale]);
  const toggle = (
    value: string,
    setter: Dispatch<SetStateAction<string[]>>,
  ) => {
    setter((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };
  const clear = () => {
    setSeries([]);
    setApplications([]);
    setQuery("");
  };
  const activeFilters = series.length + applications.length;
  const hasActiveFilters = activeFilters > 0 || query.trim().length > 0;
  return (
    <main data-content-page="all-products"
      data-header-underlay
      data-all-products-page
      className="
        -mt-[var(--site-header-height,97px)]
        isolate w-full overflow-x-clip
        bg-[#d1e8f3]
        text-[#0d5792]
        [font-family:var(--font-sf-pro),sans-serif]
        [font-variation-settings:'wdth'_125,'wght'_410]
      "
    >
      {/* HEADER SPACER */}
      <div
        data-header-spacer
        aria-hidden="true"
        className="
          h-[var(--site-header-height,97px)]
          shrink-0
        "
      />
      {/* PAGE STYLES */}
      <style>{`
        body:has([data-all-products-page]) {
          background: #d1e8f3;
        }
        [data-solutions-corner-fix] {
          border-top-left-radius: 0 !important;
          border-top-right-radius: 0 !important;
        }
        [data-solutions-corner-fix] > * {
          border-top-left-radius: 0 !important;
          border-top-right-radius: 0 !important;
        }
      `}</style>
      <section
        aria-labelledby="catalog-title"
        className="
          mx-auto w-full max-w-[1600px]
          px-5 pt-12 pb-16
          md:w-[94%]
          md:px-8
          md:pt-12
          lg:w-[90%]
          lg:px-6
          xl:px-10
        "
      >
        {/* TOP FILTER BAR */}
        <div
          className="
            mb-8 grid grid-cols-2
            items-start
            gap-x-3 gap-y-4
            sm:mb-10
            md:flex
            md:flex-wrap
            md:gap-x-7
            md:gap-y-5
            max-md:mb-16
          "
        >
          {/* TITLE */}
          <motion.div
            {...reveal("left", 0, reduced)}
            className="
              min-w-36
              sm:mr-6
              max-md:col-span-2
              max-md:mr-0
              max-md:text-center
            "
          >
            <h1
              id="catalog-title"
              className="
                m-0 text-[25px]
                font-[650]
                leading-none
                [font-variation-settings:'wdth'_125,'wght'_650]
              "
            >
              {copy.heading.title}
            </h1>
            <nav
              aria-label="Breadcrumb"
              className="
                mt-2 text-[11px]
                text-[#8ba9c0]
                max-md:hidden
              "
            >
              <Link href="/" className="hover:text-[#005eff]">
                Home
              </Link>
              <span aria-hidden="true"> &gt; </span>
              <span>{copy.heading.title}</span>
            </nav>
          </motion.div>
          {/* RESULTS */}
          <motion.output
            {...reveal("up", 0.07, reduced)}
            aria-live="polite"
            aria-atomic="true"
            data-catalog-results
            className="
              pt-2 text-[15px]
              max-md:col-span-2
              max-md:mb-2
              max-md:text-center
            "
          >
            {filtered.length} {copy.resultsLabel}
          </motion.output>
          {/* MOBILE FILTER TOGGLE */}
          <motion.button
            {...reveal("up", 0.08, reduced)}
            type="button"
            aria-controls={filterId}
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
            className="
              flex min-h-11
              cursor-pointer
              items-center
              justify-between
              gap-2
              rounded-[10px]
              bg-white px-3
              text-[13px]
              transition-colors duration-300
              hover:bg-white/75
              md:hidden
            "
          >
            <span>
              {filtersOpen ? "Close Filters" : "Open Filters"}
              {activeFilters ? ` (${activeFilters})` : ""}
            </span>
            <FiSliders aria-hidden="true" />
          </motion.button>
          {/* CLEAR ALL FILTERS */}
          {hasActiveFilters && (
            <motion.button
              {...reveal("up", 0.09, reduced)}
              type="button"
              onClick={clear}
              className="
                group/clear
                flex min-h-10
                cursor-pointer
                items-center
                gap-5
                rounded-[10px]
                bg-white
                px-3.5
                text-[13px]
                transition-[background-color,box-shadow,transform]
                duration-300
                ease-out
                hover:bg-[#005eff]
                hover:text-white
                hover:shadow-[0_5px_18px_#005eff25]
                active:scale-[0.98]
                focus-visible:outline-2
                focus-visible:outline-[#005eff]
                max-md:min-h-11
                max-md:justify-between
                max-md:gap-2
                max-md:whitespace-nowrap
                max-md:px-3
                max-md:text-[12px]
              "
            >
              <span>Clear All Filters</span>
              <FiX
                aria-hidden="true"
                className="
                  size-5
                  text-[#27272a]
                  transition-[transform,color]
                  duration-300
                  group-hover/clear:rotate-90
                  group-hover/clear:text-white
                "
              />
            </motion.button>
          )}
          {/* SEARCH */}
          <motion.label
            {...reveal("right", 0.12, reduced)}
            htmlFor={searchId}
            className="
                relative ml-auto block w-full min-w-0
                md:w-[224px] md:shrink-0
                max-md:col-span-2
              "
          >
            <span className="sr-only">Search products</span>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              style={{
                // The root layout installs SF Pro through --font-sf-pro.
                // Match this page's 125-width SF Pro instead of the
                // condensed width used in the previous search field.
                fontFamily: "var(--font-sf-pro), sans-serif",
                fontSize: "12px",
                fontWeight: 400,
                fontVariationSettings: "'wdth' 125, 'wght' 400, 'opsz' 17",
                fontOpticalSizing: "none",
                letterSpacing: "-0.02em",
              }}
              className="
                  box-border h-11 w-full min-w-0 appearance-none
                  rounded-[17px] border border-white/80 bg-white/20
                  py-0 pl-5 pr-[48px]
                  leading-none text-[#0d5792]
                  shadow-[inset_-10px_0_20px_#005eff10,0_4px_20px_#005eff12]
                  outline-none backdrop-blur-md
                  transition-[border-color,box-shadow] duration-300
                  placeholder:opacity-100 placeholder:text-[#9eb7d0]
                  [&::-webkit-search-decoration]:hidden
                  [&::-webkit-search-cancel-button]:hidden
                  focus:border-[#005eff]/60 focus:ring-2 focus:ring-[#005eff]/15
                "
            />
            <Image unoptimized
              src={`${ASSETS}/search-icon.png`}
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="
                  pointer-events-none absolute right-[17px] top-1/2
                  size-6 -translate-y-1/2 object-contain
                "
            />
          </motion.label>
        </div>
        {/* FILTERS + PRODUCTS */}
        <div
          className="
            grid items-start gap-6
            md:grid-cols-[210px_minmax(0,1fr)]
            lg:grid-cols-[minmax(220px,.92fr)_3fr]
            xl:grid-cols-[minmax(250px,.95fr)_3fr]
          "
        >
          {/* FILTER SIDEBAR */}
          <aside
            aria-label="Product filters"
            className={`
              ${filtersOpen ? "block" : "hidden"}
              min-w-0
              rounded-[30px]
              bg-white p-5
              md:block
              md:p-6
              xl:px-[35px]
              xl:py-8
            `}
          >
            <div
              id={filterId}
              className={`
                ${filtersOpen ? "mt-6 block" : "hidden"}
                space-y-9
                md:mt-0
                md:block
              `}
            >
              <FilterGroup
                title={copy.seriesLabel}
                values={SERIES}
                selected={series}
                onToggle={(value) => toggle(value, setSeries)}
              />
              <FilterGroup
                title={copy.applicationLabel}
                values={APPLICATIONS}
                selected={applications}
                onToggle={(value) => toggle(value, setApplications)}
              />
            </div>
          </aside>
          {/* PRODUCT GRID */}
          <div className="min-w-0">
            <div
              data-product-grid
              className="
                grid grid-cols-1
                gap-x-[26px]
                gap-y-[72px]
                max-md:mx-auto
                max-md:w-[calc(100%-64px)]
                min-[540px]:grid-cols-2
                lg:grid-cols-3
              "
            >
              {/* First six cards are visible immediately; remaining cards reveal on scroll. */}
              {filtered.map((product, index) => (
                <motion.article
                  {...(index < 6
                    ? { initial: false as const }
                    : reveal(
                        index % 3 === 0
                          ? "left"
                          : index % 3 === 2
                            ? "right"
                            : "up",
                        (index % 3) * 0.055,
                        reduced,
                        0.28,
                      ))}
                  key={product.id} data-product-id={product.id}
                  data-product-card={product.id}
                  className="
                    group relative
                    aspect-[288/350]
                    min-w-0
                    [@media(hover:hover)_and_(pointer:fine)]:hover:z-10
                  "
                >
                  {/* PRODUCT CARD SURFACE */}
                  <div
                    data-product-surface
                    className="
                      absolute inset-x-0
                      top-0 bottom-0
                      flex min-w-0
                      flex-col
                      rounded-[30px]
                      bg-[#f7f7f7]
                      p-4
                      text-[#4887b8]
                      transition-[bottom,background-color,color,box-shadow]
                      duration-500
                      ease-[cubic-bezier(.22,1,.36,1)]
                      group-has-[:focus-visible]:-bottom-10
                      group-has-[:focus-visible]:bg-[#005eff]
                      group-has-[:focus-visible]:text-white
                      [@media(hover:hover)_and_(pointer:fine)]:group-hover:-bottom-10
                      [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[#005eff]
                      [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-white
                      [@media(hover:hover)_and_(pointer:fine)]:group-hover:shadow-[0_15px_35px_#005eff25]
                      motion-reduce:transition-none
                      sm:p-5
                    "
                  >
                    {/* PRODUCT TITLE */}
                    <h2
                      className="
                        mr-9 mb-5
                        min-h-[45px] [overflow-wrap:anywhere]
                        text-[15px]
                        font-[540]
                        leading-[1.03]
                        tracking-[-.025em]
                      "
                    >
                      {product.name}
                    </h2>
                    {/* PRODUCT ARROW — 900MS */}
                    <span
                      aria-hidden="true"
                      className="
                        absolute top-5 right-4
                        grid size-[30px]
                        place-items-center
                        rounded-full
                        border border-transparent
                        bg-[#27272a]
                        text-white
                        transition-[background-color,border-color,transform,box-shadow]
                        duration-[900ms]
                        ease-[cubic-bezier(0.22,1,0.36,1)]
                        group-has-[:focus-visible]:rotate-90
                        group-has-[:focus-visible]:border-white/50
                        group-has-[:focus-visible]:bg-[#005eff]
                        [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-90
                        [@media(hover:hover)_and_(pointer:fine)]:group-hover:border-white/50
                        [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[#005eff]
                        motion-reduce:transition-none
                      "
                    >
                      <FiArrowUpRight className="size-[22px] text-white" />
                    </span>
                    {/* PRODUCT IMAGE */}
                    <div
                      className="
                        relative min-h-0
                        flex-1
                        overflow-hidden
                        rounded-[25px]
                        bg-[linear-gradient(180deg,#f5fcff,#e0fbff)]
                      "
                    >
                      <Image unoptimized
                        src={product.image}
                        alt={product.description}
                        fill
                        sizes="
                          (min-width:1800px) 330px,
                          (min-width:1024px) 22vw,
                          (min-width:768px) 30vw,
                          (min-width:540px) 44vw,
                          86vw
                        "
                        className="
                          object-contain
                          p-4
                          mix-blend-multiply
                        "
                      />
                    </div>
                    {/* CARD INTERACTION */}
                    <Link
                      href={catalogProductHref(product)}
                      aria-label={`View ${product.name} — ${product.description}`}
                      className="
                        absolute inset-0
                        cursor-pointer
                        rounded-[30px]
                        outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#005eff]
                        focus-visible:ring-offset-4
                      "
                    />
                  </div>
                </motion.article>
              ))}
            </div>
            {/* NO RESULTS */}
            {!filtered.length && (
              <motion.div
                {...reveal("up", 0, reduced, 0.22)}
                role="status"
                className="
                  rounded-[30px]
                  border border-white/80
                  bg-white/40
                  px-6 py-16
                  text-center
                "
              >
                <h2 className="text-2xl">No matching products</h2>
                <p className="mt-3 text-sm text-[#648aa8]">
                  Try another series, application or product name.
                </p>
                <button
                  type="button"
                  onClick={clear}
                  className="
                    mt-6 cursor-pointer
                    rounded-full
                    bg-[#005eff]
                    px-5 py-3
                    text-sm text-white
                    transition-colors duration-300
                    hover:bg-[#0049c9]
                  "
                >
                  Clear filters
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </section>
      <JoinSempaGlobal assetBase="/all-products" applyLabel="Apply" />
      <div
        data-solutions-corner-fix
        className="
          relative w-full
          overflow-hidden
          rounded-none
          bg-[#d1e8f3]
        "
      >
        <CatalogSolutions assetBase="/all-products" />
      </div>
      <RobotHand />
      <motion.div
        {...reveal("up", 0, reduced, 0.15)}
        data-all-products-newsletter
        className="
          mx-auto w-full
          max-w-[1600px]
          px-5 pt-1 pb-32
          md:w-[94%]
          md:px-8
          md:pt-8
          md:pb-32
          lg:w-[90%]
          lg:px-6
          xl:px-10
        "
      >
        <NewsletterSubscription />
      </motion.div>
    </main>
  );
}
