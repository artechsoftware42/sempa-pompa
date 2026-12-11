import SiteBreadcrumb from "@/components/layout/SiteBreadcrumb";
import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import { headers, cookies } from "next/headers";
import {notFound} from "next/navigation";
import {siteRedirect} from "@/lib/server/site-redirect";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readBlogContent,readBlogViews} from "@/lib/server/blog-store";
import {BlogDataProvider} from "@/features/blog/BlogData";
import BlogDetailPage from "@/features/blog-detail/blogDetailPage";
export const dynamic="force-dynamic";

type Props = { searchParams: Promise<{ slug?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  return detailMetadata("blog-detail", await searchParams);
}

export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) return siteRedirect("/blog");

  const locale = resolveSiteLocale((await headers()).get("x-sempa-locale"), (await cookies()).get(LANGUAGE_COOKIE)?.value);
  const value = await readBlogContent(locale);
  const article = value.blog_articles.articles.find((item) => item.slug === slug);
  if (!article) {
    await redirectDetailAlias("blog-detail", locale, slug);
    notFound();
  }

  const schema = await detailSchema("blog-detail", locale, slug);
  const views = await readBlogViews(article.id);
  return (
    <>
      <SiteBreadcrumb placement="header" title={article.title} />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeSchema(schema) }} />}
      <BlogDataProvider value={value} locale={locale}>
        <BlogDetailPage key={slug} slug={slug} views={views} />
      </BlogDataProvider>
    </>
  );
}
