import { headers, cookies } from "next/headers";
import { notFound } from "next/navigation";
import SolutionDetailsPage from "@/features/solutions-detail/solutions-detailPage";
import { SolutionsDataProvider } from "@/features/solutions-detail/SolutionsData";
import type { SolutionAssets } from "@/lib/content/solutions";
import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import { siteRedirect } from "@/lib/server/site-redirect";
import { readSolutionsContent } from "@/lib/server/solutions-store";
import { LANGUAGE_COOKIE, resolveSiteLocale } from "@/lib/site-language";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ slug?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  return detailMetadata("solutions-detail", await searchParams);
}

export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) return siteRedirect("/solutions-category");

  const locale = resolveSiteLocale((await headers()).get("x-sempa-locale"), (await cookies()).get(LANGUAGE_COOKIE)?.value);
  const value = await readSolutionsContent(locale);
  const record = value.solution_records.solutions.find((item) => item.slug === slug);
  if (!record) {
    await redirectDetailAlias("solutions-detail", locale, slug);
    notFound();
  }

  const assets = (value.solution_records.images as Record<string, SolutionAssets>)[record.id];
  const solution = {
    slug: record.slug,
    title: record.title,
    category: record.categoryId,
    headingTitle: record.heading.title || record.title,
    description: record.heading.description,
    image: assets?.map ?? "",
    hotspots: record.hotspots.map((hotspot) => ({
      id: hotspot.id,
      title: hotspot.title,
      x: Number(hotspot.x),
      y: Number(hotspot.y),
      products: hotspot.products.map((product) => ({
        id: product.id,
        name: product.name,
        alt: product.name,
        image: assets?.points[hotspot.id]?.[product.id] || null,
      })),
    })),
  };

  const schema = await detailSchema("solutions-detail", locale, slug);
  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeSchema(schema) }} />}
      <SolutionsDataProvider value={value} locale={locale} siteKey={process.env.TURNSTILE_SITE_KEY ?? ""}>
        <SolutionDetailsPage key={slug} solution={solution} />
      </SolutionsDataProvider>
    </>
  );
}
