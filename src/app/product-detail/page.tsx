import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import { headers, cookies } from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readProductContent,readProductViews} from "@/lib/server/product-store";
import {ProductDataProvider} from "@/features/products/ProductData";
import {notFound} from "next/navigation";
import {siteRedirect} from "@/lib/server/site-redirect";
import ProductDetailPage from "@/features/product-detail/productDetailPage";
export const dynamic="force-dynamic";

type Props = { searchParams: Promise<{ slug?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  return detailMetadata("product-detail", await searchParams);
}

export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) return siteRedirect("/all-products");

  const locale = resolveSiteLocale((await headers()).get("x-sempa-locale"), (await cookies()).get(LANGUAGE_COOKIE)?.value);
  const value = await readProductContent(locale);
  const product = value.product_records.products.find((item) => item.slug === slug);
  if (!product) {
    await redirectDetailAlias("product-detail", locale, slug);
    notFound();
  }

  const schema = await detailSchema("product-detail", locale, slug);
  const views = await readProductViews(product.id);
  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeSchema(schema) }} />}
      <ProductDataProvider value={value} locale={locale}>
        <ProductDetailPage key={slug} slug={slug} views={views} />
      </ProductDataProvider>
    </>
  );
}
