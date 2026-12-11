import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import { headers, cookies } from "next/headers";
import {notFound} from "next/navigation";
import {siteRedirect} from "@/lib/server/site-redirect";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readBlogContent,readBlogViews} from "@/lib/server/blog-store";
import {BlogDataProvider} from "@/features/blog/BlogData";
import BlogDetailPage from "@/features/blog-detail/blogDetailPage";
export const dynamic="force-dynamic";
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ slug?: string | string[] }> }) {
  return detailMetadata("blog-detail", await searchParams);
}
export default async function Page({searchParams}:{searchParams:Promise<{slug?:string|string[]}>}){const query=await searchParams,slug=(Array.isArray(query.slug)?query.slug[0]:query.slug)?.trim();if(!slug)return siteRedirect("/blog");const locale=resolveSiteLocale((await headers()).get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readBlogContent(locale),article=value.blog_articles.articles.find(article=>article.slug===slug);const schema=await detailSchema("blog-detail",locale,slug);if(!article){await redirectDetailAlias("blog-detail",locale,slug);notFound();}return <>{schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeSchema(schema)}} />}</>;}
