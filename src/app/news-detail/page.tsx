import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import { headers, cookies } from "next/headers";
import {notFound} from "next/navigation";
import {siteRedirect} from "@/lib/server/site-redirect";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readNewsContent} from "@/lib/server/news-store";
import {NewsDataProvider} from "@/features/news/NewsData";
import NewsDetailPage from "@/features/news-detail/newsDetailPage";
export const dynamic="force-dynamic";
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ slug?: string | string[] }> }) {
  return detailMetadata("news-detail", await searchParams);
}
export default async function Page({searchParams}:{searchParams:Promise<{slug?:string|string[]}>}){const query=await searchParams,slug=(Array.isArray(query.slug)?query.slug[0]:query.slug)?.trim();if(!slug)return siteRedirect("/news");const locale=resolveSiteLocale((await headers()).get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readNewsContent(locale);const schema=await detailSchema("news-detail",locale,slug);if(!value.news_articles.articles.some(item=>item.slug===slug)){await redirectDetailAlias("news-detail",locale,slug);notFound();}return <>{schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeSchema(schema)}} />}</>;}
