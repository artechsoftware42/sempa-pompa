"use client";

import { Fragment } from "react";
import SiteLink from "@/components/routing/SiteLink";
import { useSiteRouting } from "@/components/routing/RoutingProvider";
import { CHROME_DEFAULTS, type ChromeColumn } from "@/lib/content/site-chrome";
import { canonicalPage } from "@/lib/routing/config";
import { useChromeContent } from "./ChromeContent";
import { OPEN_HEADER_GROUP } from "./header-menu-events";

type MenuColumn = ChromeColumn & { href?: string };

const labels = {
  en: { home: "Home", navigation: "Breadcrumb" },
  tr: { home: "Ana Sayfa", navigation: "Sayfa yolu" },
  es: { home: "Inicio", navigation: "Ruta de navegación" },
  ru: { home: "Главная", navigation: "Навигационная цепочка" },
};

const headerPages = new Set([
  "/about-us", "/sustainability", "/history", "/global", "/quality", "/contact",
  "/news", "/blog", "/im-pump-technology", "/faq",
]);

const compactHeaderPages = new Set(["/news", "/news-detail", "/faq"]);

const lightTextPages = new Set([
  "/about-us", "/history", "/global", "/contact", "/im-pump-technology",
]);

const detailParents: Record<string, string> = {
  "/blog-detail": "/blog",
  "/news-detail": "/news",
  "/product-detail": "/all-products",
  "/solutions-detail": "/solutions-category",
};

const linkStyle = "relative inline-block pb-0.5 transition-colors duration-300 hover:text-[var(--breadcrumb-hover)] focus-visible:text-[var(--breadcrumb-hover)] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100";

function cleanLabel(label?: string) {
  return label?.replace(/\s*[-–—]+\s*/gu, " ").replace(/\s+/g, " ").trim() ?? "";
}

export function HeaderBreadcrumb() {
  const { canonical } = useSiteRouting();
  return headerPages.has(canonical) ? (
    <SiteBreadcrumb placement="header" lightText={lightTextPages.has(canonical)} />
  ) : null;
}

export default function SiteBreadcrumb({
  title,
  placement = "title",
  lightText = false,
}: {
  title?: string;
  placement?: "header" | "title" | "centered" | "inline";
  lightText?: boolean;
}) {
  const { canonical, config, locale, origin } = useSiteRouting();
  const { chrome_navigation } = useChromeContent();

  function matchMenu(columns: MenuColumn[], destination: string, preferredId?: string) {
    const page = canonicalPage(destination, config);
    if (!page) return;
    const matches = (href?: string) => {
      if (!href) return false;
      const url = URL.parse(href, origin);
      return url?.origin === origin && !url.search && !url.hash &&
        canonicalPage(url.pathname, config)?.id === page.id;
    };

    const destinations = columns.flatMap((column) => {
      if (column.href && matches(column.href) && cleanLabel(column.label)) {
        return [{ column, link: { id: column.id, label: column.label, href: column.href }, standalone: true }];
      }
      return column.children
        .filter((item) => matches(item.href) && cleanLabel(item.label))
        .map((link) => ({ column, link, standalone: false }));
    });
    return destinations.find(({ link }) => link.id === preferredId) ?? destinations[0];
  }

  const defaults = CHROME_DEFAULTS[locale].chrome_navigation.columns;
  const fallback = matchMenu(defaults, canonical);
  const direct = matchMenu(chrome_navigation.columns, canonical, fallback?.link.id);
  const parent = detailParents[canonical];
  const match = direct ?? (parent
    ? matchMenu(chrome_navigation.columns, parent, matchMenu(defaults, parent)?.link.id)
    : undefined);
  const currentLabel = cleanLabel(direct?.link.label || title || fallback?.link.label);
  const groupLabel = !match?.standalone && cleanLabel(match?.column.label);
  if (!currentLabel) return null;

  const crumbs = match ? [
    <SiteLink className={linkStyle} href="/">{labels[locale].home}</SiteLink>,
    groupLabel && (match.column.href && match.column.href !== "#" ? (
      <SiteLink className={linkStyle} href={match.column.href}>{groupLabel}</SiteLink>
    ) : (
      <button type="button" aria-haspopup="dialog" className={linkStyle + " cursor-pointer"}
        onClick={() => window.dispatchEvent(new CustomEvent(OPEN_HEADER_GROUP, { detail: match.column.id }))}>
        {groupLabel}
      </button>
    )),
    !direct && <SiteLink className={linkStyle} href={match.link.href}>{cleanLabel(match.link.label)}</SiteLink>,
  ].filter(Boolean) : [];

  return (
    <nav
      data-site-breadcrumb={placement}
      aria-label={labels[locale].navigation}
      className={
        "font-sans text-[10px] font-normal leading-tight [font-variation-settings:'wght'_410,'wdth'_132,'opsz'_28] xl:text-[clamp(10px,0.833333vw,21.333px)] " +
        (lightText ? "text-white/65 [--breadcrumb-hover:#fff] " : "text-[#9EB7D0] [--breadcrumb-hover:#0D5792] ") +
        (placement === "header"
          ? "absolute right-3 left-[var(--site-breadcrumb-left,24px)] top-[calc(var(--site-breadcrumb-header-height,96px)+var(--breadcrumb-gap))] z-30 w-fit max-w-[calc(100%-var(--site-breadcrumb-left,24px)-12px)] md:left-[var(--site-breadcrumb-left,8.333%)] " +
            (compactHeaderPages.has(canonical)
              ? "[--breadcrumb-gap:14px] xl:[--breadcrumb-gap:clamp(22.9165px,1.909722vw,48.889px)]"
              : "[--breadcrumb-gap:28px] xl:[--breadcrumb-gap:clamp(45.833px,3.819444vw,97.778px)]")
          : placement === "inline"
            ? "text-left"
            : "mt-2 xl:mt-[clamp(10px,0.833333vw,21.333px)] " +
              (placement === "centered" ? "text-center [&>ol]:justify-center" : "text-left"))
      }
    >
      <ol className="m-0 flex list-none flex-wrap items-baseline gap-x-2 gap-y-1 p-0 [overflow-wrap:anywhere]">
        {crumbs.map((crumb, index) => (
          <Fragment key={index}>
            <li>{crumb}</li>
            <li aria-hidden="true">&gt;</li>
          </Fragment>
        ))}
        <li aria-current="page">{currentLabel}</li>
      </ol>
    </nav>
  );
}
