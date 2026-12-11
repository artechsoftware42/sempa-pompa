import "server-only";
import {revision} from "./about-store";
import {LOCALES,type Content,type Locale,type SectionKey} from "@/lib/content/about-us";
import {applyMedia} from "@/lib/content/shared-media";
import {applySharedList,listLayouts,seedNewListCopy,type SectionLocales,type SharedListOperation} from "@/lib/content/shared-lists";
type Row={section:SectionKey;locale:Locale;content:string};
type MediaRow={section:SectionKey;content:string};
type Update={section:SectionKey;locale:Locale;content:Content;revision:string};
type MediaUpdate={section:SectionKey;content:Content;revision:string};
export class SharedStructureConflict extends Error{}
function same(a:Record<string,string>,b:Record<string,string>){const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(key=>a[key]===b[key]);}
/** Structural edits must carry four optimistic revisions and commit all languages in the same transaction. */
export function validateSharedListPayload<T extends Update>(page:string,rows:Row[],mediaRows:MediaRow[],updates:T[],mediaUpdates:MediaUpdate[],input:unknown):T[]{
 const operations=(input??[]) as SharedListOperation[];
 if(!Array.isArray(operations)||operations.length>500||JSON.stringify(operations).length>500000)throw Error("Ortak liste işlemleri geçersiz.");
 const known=new Set(rows.map(row=>row.section)),seen=new Set<string>();
 for(const update of updates){const key=update.section+":"+update.locale;if(seen.has(key))throw Error("Aynı dil kaydı iki kez gönderilemez.");seen.add(key);const row=rows.find(item=>item.section===update.section&&item.locale===update.locale);if(!row||!update.content||Array.isArray(update.content)||typeof update.content!=="object")throw Error("Bölüm veya dil geçersiz.");if(revision(row.content)!==update.revision)throw new SharedStructureConflict("İçerik başka bir oturumda değişti. Sayfayı yenileyin; taslaklarınız korunuyor.");}
 for(const update of mediaUpdates){const row=mediaRows.find(item=>item.section===update.section);if(!row)throw Error("Görsel bölümü geçersiz.");if(revision(row.content)!==update.revision)throw new SharedStructureConflict("Ortak görseller başka bir oturumda değişti. Sayfayı yenileyin.");}
 for(const op of operations){if(!op||!known.has(op.section)||!LOCALES.includes(op.locale)||!Array.isArray(op.path)||!op.change)throw Error("Ortak liste işlemi geçersiz.");for(const locale of LOCALES)if(!updates.some(row=>row.section===op.section&&row.locale===locale))throw Error("Kart ekleme, silme ve sıralama dört dil için birlikte kaydedilmelidir.");}
 const result=new Map<string,Content>();
 const sections=new Set([...updates.map(row=>row.section),...mediaUpdates.map(row=>row.section),...operations.map(op=>op.section)]);
 for(const section of sections){
  const oldMedia=JSON.parse(mediaRows.find(row=>row.section===section)?.content??"{}"),shared=mediaUpdates.find(row=>row.section===section)?.content??oldMedia,original:SectionLocales={},posted:SectionLocales={};
  for(const locale of LOCALES){const row=rows.find(item=>item.section===section&&item.locale===locale);if(!row)throw Error("Dört dilin bölüm kayıtları bulunmalıdır.");original[locale]=applyMedia(JSON.parse(row.content),oldMedia);posted[locale]=applyMedia(updates.find(item=>item.section===section&&item.locale===locale)?.content??JSON.parse(row.content),shared);}
  const sectionOps=operations.filter(op=>op.section===section);let planned=structuredClone(original);
  for(const op of sectionOps)planned=applySharedList(page,planned,op);
  for(const locale of LOCALES)if(!same(listLayouts(page,section,planned[locale]!,false),listLayouts(page,section,posted[locale]!,false)))throw Error("Kart yapısı yalnızca ortak ekleme, silme ve sıralama işlemleriyle değiştirilebilir.");
  const seeded=seedNewListCopy(original,posted,sectionOps,page),canonical=listLayouts(page,section,seeded.en!);
  for(const locale of LOCALES){if(!same(canonical,listLayouts(page,section,seeded[locale]!)))throw Error("Kartların kimlikleri, sıraları ve kategori bağlantıları tüm dillerde aynı olmalıdır.");result.set(section+":"+locale,seeded[locale]!);}
 }
 return updates.map(update=>({...update,content:result.get(update.section+":"+update.locale)??update.content}));
}
