import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {readBlogContent} from "@/lib/server/blog-store";
import {BlogDataProvider} from "@/features/blog/BlogData";
import BlogPage from "@/features/blog/blogPage";
export const dynamic="force-dynamic";
export default async function Page(){const locale=resolveSiteLocale(undefined,(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readBlogContent(locale);return <BlogDataProvider value={value} locale={locale}><BlogPage/></BlogDataProvider>;}
