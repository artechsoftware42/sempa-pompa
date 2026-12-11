import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readNewsContent} from "@/lib/server/news-store";
import {NewsDataProvider} from "@/features/news/NewsData";
import NewsPage from "@/features/news/newsPage";
export const dynamic="force-dynamic";
export default async function Page(){const locale=resolveSiteLocale(undefined,(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readNewsContent(locale);return <NewsDataProvider value={value} locale={locale}><NewsPage/></NewsDataProvider>;}
