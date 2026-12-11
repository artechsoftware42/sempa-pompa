import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readProductContent} from "@/lib/server/product-store";
import {ProductDataProvider} from "@/features/products/ProductData";
import PumpSeriesPage from "@/features/pump-series/pumpSeriesPage";
export const dynamic="force-dynamic";
export default async function Page(){const locale=resolveSiteLocale(undefined,(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readProductContent(locale);return <ProductDataProvider value={value} locale={locale}><PumpSeriesPage/></ProductDataProvider>;}
