import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readProductContent} from "@/lib/server/product-store";
import {ProductDataProvider} from "@/features/products/ProductData";
import AllProductsPage from "@/features/all-products/allProductsPage";


export default async function Page({ searchParams }: {
  searchParams: Promise<{ series?: string | string[]; application?: string | string[] }>;
}) {
const locale=resolveSiteLocale(undefined,(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readProductContent(locale);
  const query = await searchParams;
  const series = (Array.isArray(query.series) ? query.series[0] : query.series)?.trim();
  const application = (Array.isArray(query.application) ? query.application[0] : query.application)?.trim();
  return <ProductDataProvider value={value} locale={locale}><AllProductsPage key={JSON.stringify([series, application])} initialSeries={series} initialApplication={application} /></ProductDataProvider>;
}
