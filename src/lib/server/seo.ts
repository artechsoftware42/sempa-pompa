import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { permanentRedirect } from "next/navigation";
import { blogExcerpt, type BlogContent, type BlogAssets } from "@/lib/content/blog";
import { newsParagraphs, type NewsContent, type NewsAssets } from "@/lib/content/news";
import { productTitle, type ProductContent } from "@/lib/content/products";
import type { SolutionsContent, SolutionAssets } from "@/lib/content/solutions";
import type { DigitalPage } from "@/lib/content/digital-pages";
import type { ContentRecord, Locale } from "@/lib/content/about-us";
import { defaultRouting, decodedPath, ROUTE_LOCALES, type RoutePage } from "@/lib/routing/config";
import { d1, readAbout } from "./about-store";
import { readCareer } from "./career-store";
import { readContact } from "./contact-store";
import { digitalConfig, readDigitalPage } from "./digital-page-store";
import { routingRecord } from "./routing-store";
import { isIndexHost, seoOrigin } from "./seo-site";

const titles: Record<string, readonly [string, string, string, string]> = {
  home: ["Industrial Pumps and Pump Systems", "Endüstriyel Pompalar ve Pompa Sistemleri", "Bombas y sistemas de bombeo industriales", "Промышленные насосы и насосные системы"],
  "about-us": ["About Sempa", "Sempa Hakkında", "Acerca de Sempa", "О компании Sempa"],
  "all-products": ["Industrial Pump Catalog", "Endüstriyel Pompa Kataloğu", "Catálogo de bombas industriales", "Каталог промышленных насосов"],
  blog: ["Pump Engineering Articles", "Pompa Mühendisliği Yazıları", "Artículos sobre ingeniería de bombeo", "Статьи о насосном оборудовании"],
  career: ["Careers at Sempa", "Sempa Kariyer", "Empleo en Sempa", "Карьера в Sempa"],
  contact: ["Contact Sempa", "Sempa İletişim", "Contacto de Sempa", "Контакты Sempa"],
  "e-mission": ["E-Mission", "E-Misyon", "E-Misión", "Экоинициатива E-Mission"],
  "e-service": ["Pump Service and Technical Support", "Pompa Servisi ve Teknik Destek", "Servicio y asistencia técnica para bombas", "Сервис и техническая поддержка насосов"],
  faq: ["Pump Frequently Asked Questions", "Pompalar Hakkında Sık Sorulan Sorular", "Preguntas frecuentes sobre bombas", "Частые вопросы о насосах"],
  foundry: ["Industrial Foundry", "Endüstriyel Dökümhane", "Fundición industrial", "Промышленное литейное производство"],
  global: ["Sempa International Projects", "Sempa Uluslararası Projeler", "Proyectos internacionales de Sempa", "Международные проекты Sempa"],
  "green-pump": ["Green Pump and Energy Efficiency", "Green Pump ve Enerji Verimliliği", "Green Pump y eficiencia energética", "Green Pump и энергоэффективность"],
  history: ["History of Sempa", "Sempa Tarihçesi", "Historia de Sempa", "История Sempa"],
  "im-pump-technology": ["Pump Engineering and Technology", "Pompa Mühendisliği ve Teknolojisi", "Ingeniería y tecnología de bombeo", "Инженерия и технологии насосов"],
  news: ["Sempa News", "Sempa Haberleri", "Noticias de Sempa", "Новости Sempa"],
  production: ["Pump Manufacturing and R&D", "Pompa Üretimi ve Ar-Ge", "Fabricación de bombas e I+D", "Производство насосов и НИОКР"],
  "pump-series": ["Industrial Pump Series", "Endüstriyel Pompa Serileri", "Series de bombas industriales", "Серии промышленных насосов"],
  quality: ["Quality and Certification", "Kalite ve Sertifikasyon", "Calidad y certificación", "Качество и сертификация"],
  "solutions-category": ["Industrial Pump Applications", "Endüstriyel Pompa Uygulamaları", "Aplicaciones industriales de bombeo", "Промышленные области применения насосов"],
  sustainability: ["Sustainability at Sempa", "Sempa Sürdürülebilirlik", "Sostenibilidad en Sempa", "Устойчивое развитие Sempa"],
};

const mediaSections: Record<string, string> = {
  "all-catalog": "catalogs", video: "video", photo: "photo", "user-manuals": "user_manuals",
  "documents-certification": "documents", "pump-control-panel": "control_manuals",
};
const detailSources = {
  "blog-detail": "blog", "news-detail": "news", "product-detail": "all-products", "solutions-detail": "solutions-category",
} as const;
type DetailPage = keyof typeof detailSources;
type Entry = { id: string; slug: string; title: string; description?: string; image?: string; date?: string };
type Entries = Partial<Record<Locale, Entry>>;
const noIndex: Metadata = { robots: { index: false, follow: true } };

export async function getSeoRouting(strict: boolean) {
  try { return (await routingRecord()).config; }
  catch (error) { if (strict) throw error; return defaultRouting(); }
}

function clean(value?: string) {
  return value?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || undefined;
}

function text(value: unknown): string | undefined {
  if (typeof value === "string") return clean(value);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of ["text", "title", "headline", "main", "label", "titleLine1", "line1", "description", "subtitle"]) {
      const result = text(record[key]);
      if (result) return result;
    }
  }
}

function mediaCandidates(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(mediaCandidates);
}

function publicMedia(value: string | undefined, origin: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, origin);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return;
    if (/\.(?:png|a?png|jpe?g|webp|gif|avif)(?:$|\?)/i.test(url.pathname + url.search)) return url.href;
  } catch { /* Ignore invalid media references. */ }
}

function urlFor(origin: string, page: RoutePage, locale: Locale, slug?: string) {
  const url = new URL(page.paths[locale], origin);
  if (slug) url.searchParams.set("slug", slug);
  return url.href;
}

export function languageUrls(origin: string, page: RoutePage, records?: Entries) {
  const languages: Record<string, string> = {};
  for (const locale of ROUTE_LOCALES) {
    if (page.seo?.[locale]?.index !== false && (!records || records[locale])) languages[locale] = urlFor(origin, page, locale, records?.[locale]?.slug);
  }
  if (languages.en) languages["x-default"] = languages.en;
  return languages;
}

export function isLandingPage(id: string) {
  return id in titles || id.startsWith("media/");
}

function indexable(id: string) {
  return isLandingPage(id) && id !== "e-service";
}

async function pageRows(id: string, locale: Locale) {
  if (id === "about-us") return readAbout(locale);
  if (id === "contact") return readContact(locale);
  if (id === "career") return readCareer(locale);
  return readDigitalPage((id.startsWith("media/") ? "media" : id) as DigitalPage, locale);
}

function titleAndDescription(id: string, locale: Locale, rows: ContentRecord[]) {
  const section = id.split("/")[1];
  const hero = rows.find(row => row.section === (section ? mediaSections[section] : "hero")) ??
    rows.find(row => /(?:^|_)hero$/.test(row.section));
  const content = hero?.content;
  const title = titles[id]?.[ROUTE_LOCALES.indexOf(locale)] ?? (
    section ? ({ en: "Media Library", tr: "Medya Kütüphanesi", es: "Biblioteca multimedia", ru: "Медиатека" })[locale] : "SEMPA");
  const heading = text(content?.heading ?? content?.title);
  const heroHeading = content?.heading as Record<string, unknown> | undefined;
  const description = text(content?.description ?? content?.subtitle ?? heroHeading?.description ?? heroHeading?.subtitle)
    ?? rows.map(row => text(row.content.description ?? row.content.subtitle)).find(Boolean);
  const fallback = {
    en: "Explore %s on the SEMPA website.",
    tr: "SEMPA’nın %s sayfasındaki bilgilere göz atın.",
    es: "Consulta la información de SEMPA sobre %s.",
    ru: "Информация SEMPA: %s.",
  }[locale].replace("%s", title);
  const origin = seoOrigin();
  const image = origin
    ? mediaCandidates(content?.images).find(src => publicMedia(src, origin))
    : undefined;
  return { title: id === "home" ? title : heading || title, description: description ?? fallback, image };
}

function extractEntries(kind: DetailPage, rows: ContentRecord[]): Entry[] {
  const map = Object.fromEntries(rows.map(row => [row.section, row.content]));
  if (kind === "blog-detail") {
    const data = (map as BlogContent).blog_articles;
    return data.articles.map(item => ({ ...item, description: blogExcerpt(item),
      image: (data.images as Record<string, BlogAssets>)[item.id]?.cover }));
  }
  if (kind === "news-detail") {
    const data = (map as NewsContent).news_articles;
    return data.articles.map(item => ({ ...item, description: item.introduction.description || newsParagraphs(item.body)[0],
      image: (data.images as Record<string, NewsAssets>)[item.id]?.color }));
  }
  if (kind === "product-detail") {
    const data = map as ProductContent;
    return data.product_records.products.map(item => ({ ...item,
      title: productTitle(item, data.product_series.series),
      image: (data.product_records.images as Record<string, { photo1?: string }>)[item.id]?.photo1 }));
  }
  const data = (map as SolutionsContent).solution_records;
  return data.solutions.map(item => ({ ...item, title: item.heading.title || item.title, description: item.heading.description,
    image: (data.images as Record<string, SolutionAssets>)[item.id]?.map }));
}

function validEntry(entry: Entry) {
  return !!(entry.id && clean(entry.slug) && clean(entry.title));
}

export async function detailEntries(kind: DetailPage, locale: Locale) {
  const source = detailSources[kind];
  const rows = await readDigitalPage(source, locale);
  if (rows.length !== digitalConfig(source).sections.length) throw Error("Incomplete SEO content: " + source);
  return extractEntries(kind, rows).filter(validEntry);
}

async function context() {
  const h = await headers();
  const raw = h.get("x-sempa-locale");
  const locale = ROUTE_LOCALES.includes(raw as Locale) ? raw as Locale : "en";
  const host = h.get("host");
  const origin = seoOrigin();
  return { h, locale, origin, index: !!origin && isIndexHost(host) };
}

function metadata(origin: string, page: RoutePage, locale: Locale, entry: Pick<Entry, "title" | "description" | "image">, enabled: boolean, records?: Entries): Metadata {
  const override = records ? undefined : page.seo?.[locale];
  const title = clean(override?.title ?? entry.title) + " | SEMPA";
  const description = clean(override?.description ?? entry.description)?.slice(0, 320);
  const socialTitle = clean(override?.ogTitle) ?? title;
  const socialDescription = clean(override?.ogDescription) ?? description;
  const canonical = urlFor(origin, page, locale, records?.[locale]?.slug);
  const image = publicMedia(entry.image, origin);
  return {
    title, description,
    robots: { index: enabled && page.seo?.[locale]?.index !== false, follow: true },
    alternates: { canonical, ...(page.seo?.[locale]?.index !== false && { languages: languageUrls(origin, page, records) }) },
    openGraph: { type: ["blog-detail", "news-detail"].includes(page.id) ? "article" : "website", siteName: "SEMPA", title: socialTitle, description: socialDescription,
      url: canonical, locale: { en: "en_GB", tr: "tr_TR", es: "es_ES", ru: "ru_RU" }[locale], ...(image && { images: [image] }) },
    twitter: { card: image ? "summary_large_image" : "summary", title: socialTitle, description: socialDescription, ...(image && { images: [image] }) },
  };
}

export async function landingMetadata(): Promise<Metadata> {
  const { h, locale, origin, index } = await context();
  const id = h.get("x-sempa-page") ?? "";
  if (!isLandingPage(id)) return noIndex;
  const config = await getSeoRouting(index);
  const page = config.pages.find(route => route.id === id);
  if (!page || decodedPath(h.get("x-sempa-public-path") ?? "") !== page.paths[locale]) return noIndex;
  const rows = await pageRows(id, locale).catch(error => { if (index) throw error; return []; });
  const entry = titleAndDescription(id, locale, rows);
  if (!origin) return { ...noIndex, ...entry };
  return metadata(origin, page, locale, entry, index && indexable(id));
}

export async function detailMetadata(kind: DetailPage, query: { slug?: string | string[] }): Promise<Metadata> {
  const { locale, origin, index } = await context();
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) return noIndex;
  const read = (language: Locale) => detailEntries(kind, language).catch(error => {
    if (index) throw error;
    return [];
  });
  const entry = (await read(locale)).find(record => record.slug === slug);
  if (!entry) return noIndex;
  if (!origin) return { ...noIndex, title: entry.title + " | SEMPA", description: clean(entry.description) };
  const [config, translated] = await Promise.all([getSeoRouting(index), Promise.all(ROUTE_LOCALES.map(read))]);
  const page = config.pages.find(route => route.id === kind);
  if (!page) return noIndex;
  const records: Entries = {};
  ROUTE_LOCALES.forEach((language, i) => {
    const match = translated[i].find(item => item.id === entry.id);
    if (match) records[language] = match;
  });
  return metadata(origin, page, locale, entry, index, records);
}

export async function sitemapEntries(origin: string) {
  const { pages } = await getSeoRouting(true);
  const entries: { url: string; languages: Record<string, string> }[] = [];
  for (const page of pages.filter(page => indexable(page.id))) {
    const languages = languageUrls(origin, page);
    for (const locale of ROUTE_LOCALES) if (languages[locale]) entries.push({ url: languages[locale], languages });
  }
  await Promise.all((Object.keys(detailSources) as DetailPage[]).map(async kind => {
    const page = pages.find(page => page.id === kind);
    if (!page) throw Error("Missing SEO route " + kind);
    const source = detailSources[kind];
    const rows = await readDigitalPage(source, undefined, false);
    const groups = new Map<string, Entries>();
    for (const locale of ROUTE_LOCALES) {
      const local = rows.filter(row => row.locale === locale);
      if (local.length !== digitalConfig(source).sections.length) throw Error("Incomplete SEO sitemap content");
      for (const entry of extractEntries(kind, local).filter(validEntry)) {
        const records = groups.get(entry.id) ?? {};
        records[locale] = entry;
        groups.set(entry.id, records);
      }
    }
    for (const records of groups.values()) {
      const languages = languageUrls(origin, page, records);
      for (const locale of ROUTE_LOCALES) if (languages[locale]) entries.push({ url: languages[locale], languages });
    }
  }));
  return [...new Map(entries.map(entry => [entry.url, entry])).values()].sort((a, b) => a.url.localeCompare(b.url));
}

export async function detailSchema(kind: DetailPage, locale: Locale, slug: string) {
  const origin = seoOrigin();
  if (!origin) return;
  const { index } = await context();
  try {
    const [config, entries] = await Promise.all([getSeoRouting(index), detailEntries(kind, locale)]);
    const page = config.pages.find(route => route.id === kind);
    const entry = entries.find(item => item.slug === slug);
    if (!page || !entry) return;
    return { "@context": "https://schema.org", "@type": {
      "blog-detail": "BlogPosting", "news-detail": "NewsArticle", "product-detail": "Product", "solutions-detail": "WebPage",
    }[kind], name: clean(entry.title), headline: kind === "blog-detail" || kind === "news-detail" ? clean(entry.title) : undefined,
      url: urlFor(origin, page, locale, entry.slug), inLanguage: locale, description: clean(entry.description),
      image: publicMedia(entry.image, origin), datePublished: entry.date && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : undefined };
  } catch (error) { if (index) throw error; }
}

export function serializeSchema(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export async function redirectDetailAlias(kind: DetailPage, locale: Locale, slug: string) {
  if (process.env.SEO_SLUG_HISTORY !== "1") return;
  const { index } = await context();
  const [result, config, entries] = await Promise.all([
    d1({ sql: "SELECT record_id AS content FROM seo_slug_aliases WHERE page_id=? AND locale=? AND slug=?", params: [kind, locale, slug] }),
    getSeoRouting(index),
    detailEntries(kind, locale),
  ]);
  const id = result[0].results[0]?.content;
  const page = config.pages.find(route => route.id === kind);
  const entry = entries.find(item => item.id === id);
  if (page && entry && entry.slug !== slug) {
    permanentRedirect(page.paths[locale] + "?" + new URLSearchParams({ slug: entry.slug }));
  }
}
