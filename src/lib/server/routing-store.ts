import "server-only";
import { cache } from "react";
import {d1,revision} from "./about-store";
import {defaultRouting,ROUTE_LOCALES,normalizeRoutePath,normalizeAnchor,canonicalPath,type RoutingConfig,type RoutePage,type PageSeoOverride} from "@/lib/routing/config";
async function routingRecordUncached(){const result=await d1({sql:"SELECT content FROM site_routing WHERE id='main'"});const raw=result[0].results[0]?.content;if(!raw)throw Error("Bağlantı ayarları bulunamadı.");return {config:JSON.parse(raw) as RoutingConfig,revision:revision(raw),raw};}
export async function readRouting(){try{return(await routingRecord()).config;}catch{return defaultRouting();}}
function prepareSeo(input: unknown): RoutePage["seo"] {
  if (!input || typeof input !== "object" || Array.isArray(input)) return undefined;
  const result: NonNullable<RoutePage["seo"]> = {};
  for (const locale of ROUTE_LOCALES) {
    const item = (input as Record<string, unknown>)[locale];
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    const value: PageSeoOverride = {};
    for (const field of ["title", "description", "ogTitle", "ogDescription"] as const) {
      const text = row[field];
      if (typeof text === "string" && text.trim()) value[field] = text.trim().slice(0, field.toLowerCase().includes("title") ? 120 : 320);
    }
    if (row.index === false) value.index = false;
    if (Object.keys(value).length) result[locale] = value;
  }
  return Object.keys(result).length ? result : undefined;
}
const unsafePath=/^\/(admin|api|_next|_vercel)(\/|$)/;
export function prepareRouting(input:unknown,old:RoutingConfig):RoutingConfig{
 if(!Array.isArray(input)||input.length!==old.pages.length)throw Error("Sayfa listesi değiştirilemez.");const pages:RoutePage[]=[];const used=new Map<string,string>();const identities=new Map(old.pages.map(page=>[canonicalPath(page.id),page.id]));
 for(const original of old.pages){const posted=input.find(page=>page?.id===original.id);if(!posted||!posted.paths||!Array.isArray(posted.sections)||posted.sections.length!==original.sections.length)throw Error("Sayfa ve bölüm kimlikleri korunmalıdır.");const page=structuredClone(original);
  if (Object.hasOwn(posted,"seo")) page.seo=prepareSeo(posted.seo);
  for(const locale of ROUTE_LOCALES){if(typeof posted.paths[locale]!=="string")throw Error("Her dil için sayfa adresi gerekli.");const normalized=normalizeRoutePath(posted.paths[locale]);const path=/^\/(en|tr|es|ru)(\/|$)/.test(normalized)?normalized:"/"+locale+(normalized==="/"?"":normalized);if(path!=="/"+locale&&!path.startsWith("/"+locale+"/"))throw Error("Sayfa yolu kendi dil önekiyle başlamalı: /"+locale+"/…");if(path.length>200||!/^\/(?:[\p{L}\p{N}_-]+(?:\/[\p{L}\p{N}_-]+)*)?$/u.test(path)||unsafePath.test(path)||["/robots","/sitemap","/favicon"].includes(path))throw Error("Geçerli bir sayfa yolu yazın. Boşluklar tireye dönüşür; ?, #, nokta ve özel karakterler kullanılamaz.");const owner=page.id+":"+locale;if(used.has(path))throw Error(path+" adresi birden fazla sayfa veya dilde kullanılamaz.");if(identities.has(path)&&identities.get(path)!==page.id)throw Error(path+" başka bir sayfanın kalıcı adresiyle çakışıyor.");const prior=old.aliases.find(alias=>alias.path===path&&(alias.pageId!==page.id||alias.locale!==locale));if(prior)throw Error(path+" başka bir sayfanın eski adresi olarak kullanılıyor.");used.set(path,owner);page.paths[locale]=path;}
  for(const section of page.sections){const incoming=posted.sections.find((item:{id:string})=>item.id===section.id);if(!incoming?.anchors)throw Error("Bölüm adresleri eksik.");for(const locale of ROUTE_LOCALES){if(typeof incoming.anchors[locale]!=="string")throw Error("Her dil için bölüm adı gerekli.");const value=normalizeAnchor(incoming.anchors[locale]);if(!value||value.length>120||!/^[\p{L}\p{N}_-]+$/u.test(value))throw Error("Bölüm adında yalnız harf, rakam, tire ve alt çizgi kullanın.");if(page.sections.some(other=>other.id!==section.id&&other.id===value)||old.anchorAliases.some(a=>a.pageId===page.id&&a.sectionId!==section.id&&a.value===value))throw Error("Bölüm adı başka bir bölümle çakışıyor.");section.anchors[locale]=value;}}
  for(const section of page.sections)for(const value of Object.values(section.anchors))if(page.sections.some(other=>other.id!==section.id&&Object.values(other.anchors).includes(value)))throw Error("Bölüm adı başka bir dildeki farklı bölümle çakışıyor.");
  for(const locale of ROUTE_LOCALES){const values=page.sections.map(section=>section.anchors[locale]);if(new Set(values).size!==values.length)throw Error(page.title+" içinde aynı dilde bölüm adları benzersiz olmalı.");}pages.push(page);
 }
 const aliases=[...old.aliases],anchorAliases=[...old.anchorAliases];for(const page of pages){const before=old.pages.find(p=>p.id===page.id)!;for(const locale of ROUTE_LOCALES){if(before.paths[locale]!==page.paths[locale]&&!aliases.some(a=>a.path===before.paths[locale]))aliases.push({path:before.paths[locale],pageId:page.id,locale});for(const section of page.sections){const prior=before.sections.find(s=>s.id===section.id)!;if(prior.anchors[locale]!==section.anchors[locale]&&!anchorAliases.some(a=>a.pageId===page.id&&a.locale===locale&&a.value===prior.anchors[locale]))anchorAliases.push({pageId:page.id,sectionId:section.id,locale,value:prior.anchors[locale]});}}}
 if(aliases.length>3000||anchorAliases.length>10000)throw Error("Bağlantı geçmişi sınırına ulaşıldı.");return {version:1,pages,aliases,anchorAliases};
}

export const routingRecord = cache(routingRecordUncached);
