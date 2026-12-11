import { detailMetadata, detailSchema, redirectDetailAlias, serializeSchema } from "@/lib/server/seo";
import {siteRedirect} from '@/lib/server/site-redirect';
import SolutionDetailsPage from '@/features/solutions-detail/solutions-detailPage';
import {SolutionsDataProvider} from '@/features/solutions-detail/SolutionsData';
import {readSolutionsContent} from '@/lib/server/solutions-store';
import { headers, cookies } from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from '@/lib/site-language';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ slug?: string | string[] }> }) {
  return detailMetadata("solutions-detail", await searchParams);
}
export default async function Page({searchParams}:{searchParams:Promise<{slug?:string|string[]}>}){const query=await searchParams,slug=Array.isArray(query.slug)?query.slug[0]:query.slug;if(!slug?.trim())return siteRedirect('/solutions-category');const locale=resolveSiteLocale((await headers()).get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readSolutionsContent(locale),record=value.solution_records.solutions.find(s=>s.slug===slug);const schema=await detailSchema("solutions-detail",locale,slug);if(!record){await redirectDetailAlias("solutions-detail",locale,slug);notFound();}const assets=(value.solution_records.images as Record<string,{map:string;points:Record<string,Record<string,string>>}>)[record.id];const solution={slug:record.slug,title:record.title,category:record.categoryId,headingTitle:record.heading.title||record.title,description:record.heading.description,image:assets?.map??'',hotspots:record.hotspots.map(h=>({id:h.id,title:h.title,x:Number(h.x),y:Number(h.y),products:h.products.map(p=>({id:p.id,name:p.name,alt:p.name,image:assets?.points[h.id]?.[p.id]||null}))}))};return <>{schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeSchema(schema)}} />}</>;}
