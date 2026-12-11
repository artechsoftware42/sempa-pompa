import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {MEDIA_DEFAULTS,type MediaContent} from "@/lib/content/digital-pages";
import {readDigitalPage,digitalConfig} from "@/lib/server/digital-page-store";
import {MediaDataProvider} from "@/features/media/MediaData";
export const dynamic="force-dynamic";
import { notFound } from "next/navigation";
import MediaPage from "@/features/media/MediaPage";

const validTabs = [
  "all-catalog",
  "video",
  "photo",
  "user-manuals",
  "documents-certification",
  "pump-control-panel",
] as const;

export type MediaTab = (typeof validTabs)[number];

export default async function Page({
  params,searchParams,
}: {
  params: Promise<{ tab: string }>;
  searchParams:Promise<{lang?:string|string[]}>;
}) {
  const { tab } = await params;

  if (!validTabs.some((item) => item === tab)) {
    notFound();
  }

  const {lang}=await searchParams,locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);
  let content=MEDIA_DEFAULTS[locale];try{const rows=await readDigitalPage("media",locale);if(rows.length===digitalConfig("media").sections.length)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as MediaContent;}catch{console.error("Media content unavailable; using defaults.");}
  return <MediaDataProvider key={tab+":"+locale} value={content} locale={locale}><MediaPage tab={tab as MediaTab}/></MediaDataProvider>;
}
