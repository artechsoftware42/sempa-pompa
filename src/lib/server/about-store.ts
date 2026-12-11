import "server-only";
import { cache } from "react";
import {applyMedia} from "@/lib/content/shared-media";
import { createHash } from "node:crypto";
import { LOCALES, SECTIONS, validMediaUrl, type Content, type ContentRecord, type Locale, type SectionKey } from "@/lib/content/about-us";
export const revision = (value:string) => createHash("sha256").update(value).digest("hex");
type Query = { sql:string; params?:string[] };
export async function d1(query: Query | {batch:Query[]}) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID, database = process.env.CLOUDFLARE_D1_DATABASE_ID, token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !database || !token) throw new Error("Veritabanı bağlantısı yapılandırılmamış.");
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`, {
    method:"POST", headers:{ Authorization:`Bearer ${token}`, "Content-Type":"application/json" },
    body:JSON.stringify(query), cache:"no-store", signal:AbortSignal.timeout(20000),
  });
  const data = await response.json();
  if (!response.ok || !data.success || data.result?.some((r:{success:boolean}) => !r.success)) throw new Error("Veritabanına ulaşılamadı. Lütfen yeniden deneyin.");
  return data.result as { results: { section:SectionKey; locale:Locale; content:string }[]; meta:{ changes:number } }[];
}
async function readAboutUncached(locale?:Locale): Promise<ContentRecord[]> {
  const results = await d1({batch:[{sql:"SELECT section, locale, content FROM about_us"+(locale?" WHERE locale=?":"")+" ORDER BY id",params:locale?[locale]:[]},{sql:"SELECT section, content FROM about_us_media"}]});
  return results[0].results.map(row=>{
   const shared=results[1].results.find(item=>item.section===row.section);
   const content=applyMedia(JSON.parse(row.content),shared?JSON.parse(shared.content):{});
   return {section:row.section,locale:row.locale,content,revision:revision(row.content),mediaRevision:revision(shared?.content??"{}")};
  });
}
export function validateContent(section:SectionKey, content:unknown): asserts content is Content {
  if (!content || typeof content !== "object" || Array.isArray(content) || JSON.stringify(content).length > 150000) throw new Error("İçerik biçimi geçersiz.");
  function walk(value:unknown, depth:number, key="",parent="") {
    if (depth > 12) throw new Error("İçerik yapısı çok derin.");
    if (typeof value === "string") {
      if (value.length > 16000) throw new Error("Bir alan izin verilen uzunluğu aşıyor.");
      if ((["src","background","heritageIcon"].includes(key)||(key==="location"&&parent==="images")) && value && !validMediaUrl(value) && !/^[^/:\\]+\.(png|webp|gif|jpe?g|mp4|webm)$/i.test(value)) throw new Error("Geçerli bir medya yolu veya http(s) adresi girin.");
      if (key === "href" && value && !(value.startsWith("#") || validMediaUrl(value) || /^(mailto:|tel:)/.test(value))) throw new Error("Buton bağlantısı geçersiz.");
    } else if (Array.isArray(value)) { if (value.length > 100) throw new Error("Çok fazla kayıt."); value.forEach(item => walk(item,depth+1,key,parent)); }
    else if (value && typeof value === "object") { for (const [name,item] of Object.entries(value)) { if (["__proto__","constructor","prototype"].includes(name)) throw new Error("Geçersiz alan."); walk(item,depth+1,name,key); } }
    else if (value !== null && !["number","boolean"].includes(typeof value)) throw new Error("Geçersiz değer.");
  }
  walk(content,0);
  const c=content as Content;
  const requiredCards = section==="hero" ? 3 : section==="strategic_direction" ? 2 : section==="corporate_culture" ? 6 : section==="sempa_at_a_glance" ? 4 : undefined;
  if (requiredCards && (!Array.isArray(c.cards) || c.cards.length !== requiredCards)) throw new Error(`Bu bölümde ${requiredCards} kart bulunmalıdır.`);
  if (section!=="global_presence" && (!c.heading || typeof c.heading!=="object" || Array.isArray(c.heading) || typeof c.heading.title!=="string" || !c.heading.title.trim())) throw new Error("Bölüm başlığı boş bırakılamaz.");
  if (section==="about" && (!Array.isArray(c.photos) || !Array.isArray(c.highlights) || c.highlights.length!==2)) throw new Error("Galeri veya göstergeler geçersiz.");
}
export function validKeys(section:string,locale:string): section is SectionKey { return SECTIONS.some(s=>s.key===section) && LOCALES.includes(locale as Locale); }

export const readAbout = cache(readAboutUncached);
