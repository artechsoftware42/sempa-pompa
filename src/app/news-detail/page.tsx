import SiteBreadcrumb from "@/components/layout/SiteBreadcrumb";
import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import { headers, cookies } from "next/headers";
import {notFound} from "next/navigation";
import {siteRedirect} from "@/lib/server/site-redirect";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readNewsContent} from "@/lib/server/news-store";
import {NewsDataProvider} from "@/features/news/NewsData";
import NewsDetailPage from "@/features/news-detail/newsDetailPage";
export const dynamic="force-dynamic";

type Props = { searchParams: Promise<{ slug?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  return detailMetadata("news-detail", await searchParams);
}

export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) return siteRedirect("/news");

  const locale = resolveSiteLocale((await headers()).get("x-sempa-locale"), (await cookies()).get(LANGUAGE_COOKIE)?.value);
  const value = await readNewsContent(locale);
  const article = value.news_articles.articles.find((item) => item.slug === slug);
  if (!article) {
    await redirectDetailAlias("news-detail", locale, slug);
    notFound();
  }

  const schema = await detailSchema("news-detail", locale, slug);
  return (
    <>
      <SiteBreadcrumb placement="header" title={article.title} />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeSchema(schema) }} />}
      <NewsDataProvider value={value} locale={locale}>
        <NewsDetailPage key={slug} article={slug} />
      </NewsDataProvider>
    </>
  );
}
