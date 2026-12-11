import {isSolutionMode} from '@/lib/content/solutions';
import {isProductMode} from "@/lib/content/products";
import {isBlogMode,seedBlankBlogParagraphs} from "@/lib/content/blog";
import {isNewsMode} from "@/lib/content/news";
import {validateSharedListPayload,SharedStructureConflict} from "@/lib/server/shared-list-payload";
import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/server/admin-auth";
import { d1, revision } from "@/lib/server/about-store";
import {deletedMedia,mediaReferences,ensureDeletionTable} from "@/lib/server/media-usage";
import {readDigitalPage,digitalConfig,validDigitalKeys,validateDigitalContent,validateDigitalRelations} from "./digital-page-store";
import type {DigitalPage} from "@/lib/content/digital-pages";
import {applyMedia,withoutMedia} from "@/lib/content/shared-media";
import {type Content,type Locale,type SectionKey} from "@/lib/content/about-us";
export function digitalPageHandlers(page:DigitalPage){
const config=digitalConfig(page),CONTACT_SECTIONS=config.sections;
const readContact=()=>readDigitalPage(page);
const validContactKeys=(section:string,locale:string)=>validDigitalKeys(page,section,locale);
const validateContactContent=(section:string,content:unknown)=>validateDigitalContent(page,section,content);
async function GET(){
 if(!await isAdmin())return NextResponse.json({error:"Oturum gerekli."},{status:401});
 try{return NextResponse.json({records:await readContact()},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"İçerikler alınamadı."},{status:502});}
}
type Update={section:SectionKey;locale:Locale;content:Content;revision:string};
type MediaUpdate={section:SectionKey;content:Content;revision:string};
const conflict=()=>NextResponse.json({error:"Bir içerik başka bir oturumda değişti. Sayfayı yenileyip yeniden deneyin. Taslaklarınız korunuyor."},{status:409});
async function PUT(request:Request){
 if(!await isAdmin())return NextResponse.json({error:"Oturum süresi doldu. Yeniden giriş yapın."},{status:401});
 if(!sameOrigin(request))return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 try{
  if(Number(request.headers.get("content-length"))>2*1024*1024)throw new Error("İçerik çok büyük.");
  const body=await request.json();
  let updates:Update[]=Array.isArray(body.updates)?body.updates:body.section?[body]:[];
  const mediaUpdates:MediaUpdate[]=Array.isArray(body.mediaUpdates)?body.mediaUpdates:[];
  if((!updates.length&&!mediaUpdates.length)||updates.length>config.sections.length*4||mediaUpdates.length>config.sections.length)throw new Error("Kayıt sayısı geçersiz.");
  const results=await d1({batch:[{sql:`SELECT section,locale,content FROM ${config.table}`},{sql:`SELECT section,content FROM ${config.media}`}]});
  const originalRows=results[0].results,mediaRows=results[1].results;
  updates=validateSharedListPayload(page,originalRows,mediaRows,updates,mediaUpdates,body.listOperations);
  if(isNewsMode(page)||isBlogMode(page)){
   const articleSection=isBlogMode(page)?"blog_articles":"news_articles";
   const old=JSON.parse(originalRows.find(row=>row.section===articleSection&&row.locale==="en")?.content??'{"articles":[]}').articles as Content[];
   const now=new Date().toISOString();
   updates=updates.map(item=>item.section!==articleSection?item:{...item,content:{...item.content,articles:(item.content.articles as Content[]).map(article=>({...article,createdAt:old.find(before=>before.id===article.id)?.createdAt??now}))}});
  }
  if(isBlogMode(page)){const posted=updates.filter(item=>item.section==="blog_articles");updates=updates.map(item=>item.section!=="blog_articles"?item:{...item,content:posted.reduce((target,source)=>seedBlankBlogParagraphs(source.content,target),item.content)});}
  const pending:{kind:string;section:SectionKey;locale?:Locale;content:string;original:string}[]=[];const seen=new Set<string>();
  for(const item of mediaUpdates){
   if(!CONTACT_SECTIONS.some(s=>s.key===item.section)||typeof item.revision!=="string"||!item.content||Array.isArray(item.content)||typeof item.content!=="object")throw new Error("Ortak görsel kaydı geçersiz.");
   if(seen.has(item.section))throw new Error("Ortak görsel kaydı tekrarlanamaz.");seen.add(item.section);
   const original=mediaRows.find(row=>row.section===item.section);if(!original||revision(original.content)!==item.revision)return conflict();
   const old=JSON.parse(original.content);const allowed=Object.keys(old);
   if(Object.keys(item.content).some(key=>!allowed.includes(key))||allowed.some(key=>!(key in item.content)))throw new Error("Görsel alanları değiştirilemez.");
   pending.push({kind:"media",section:item.section,content:JSON.stringify(item.content),original:original.content});
  }
  seen.clear();
  for(const item of updates){
   if(!validContactKeys(item.section,item.locale)||typeof item.revision!=="string")throw new Error("Bölüm veya dil geçersiz.");
   const key=item.section+":"+item.locale;if(seen.has(key))throw new Error("Aynı bölüm ve dil iki kez gönderilemez.");seen.add(key);
   const original=originalRows.find(row=>row.section===item.section&&row.locale===item.locale);if(!original||revision(original.content)!==item.revision)return conflict();
   const parsed=JSON.parse(original.content),content=withoutMedia(item.content);
   if(JSON.stringify(content.admin)!==JSON.stringify(parsed.admin)||JSON.stringify(content.contentSource)!==JSON.stringify(parsed.contentSource))throw new Error("Yönetim kuralları değiştirilemez.");
   pending.push({kind:"text",section:item.section,locale:item.locale,content:JSON.stringify(content),original:original.content});
  }
  for(const row of originalRows){
   const text=pending.find(item=>item.kind==="text"&&item.section===row.section&&item.locale===row.locale);
   const media=pending.find(item=>item.kind==="media"&&item.section===row.section);
   if(!text&&!media)continue;
   const shared=media?.content??mediaRows.find(item=>item.section===row.section)?.content??"{}";
   validateContactContent(row.section as SectionKey,applyMedia(JSON.parse(text?.content??row.content),JSON.parse(shared)));
  }
  if(page==="faq"||isSolutionMode(page)||isProductMode(page)||isNewsMode(page)||isBlogMode(page))for(const locale of ["en","tr","es","ru"]){const sections=Object.fromEntries(originalRows.filter(row=>row.locale===locale).map(row=>{const changed=pending.find(item=>item.kind==="text"&&item.section===row.section&&item.locale===locale);return [row.section,JSON.parse(changed?.content??row.content)];}));validateDigitalRelations(page,sections);}
  const references=mediaReferences(pending.map(item=>JSON.parse(item.content)));
  await ensureDeletionTable();
  if(await deletedMedia(references))return NextResponse.json({error:"Seçilen dosyalardan biri kütüphaneden silinmiş. Görseller alanından yeni bir dosya seçin."},{status:409});
  const json=JSON.stringify(pending);
  // D1 executes the batch as a transaction: the guard fails before any writes on a stale revision.
  const relationGuard=(page==="faq"||page==="foundry"||page==="global"||isSolutionMode(page)||isProductMode(page)||isNewsMode(page)||isBlogMode(page))?`AND NOT EXISTS(SELECT 1 FROM json_each(?) snapshot LEFT JOIN ${config.table} a ON a.section=json_extract(snapshot.value,'$.section') AND a.locale=json_extract(snapshot.value,'$.locale') WHERE a.content IS NOT json_extract(snapshot.value,'$.content'))`:"";
  const guard=`WITH pending AS (SELECT json_extract(value,'$.kind') AS kind,json_extract(value,'$.section') AS section,json_extract(value,'$.locale') AS locale,json_extract(value,'$.original') AS original FROM json_each(?))
  SELECT CASE WHEN ((SELECT COUNT(*) FROM ${config.table} a JOIN pending p ON p.kind='text' AND p.section=a.section AND p.locale=a.locale AND p.original=a.content)+(SELECT COUNT(*) FROM ${config.media} a JOIN pending p ON p.kind='media' AND p.section=a.section AND p.original=a.content))=CAST(? AS INTEGER) AND NOT EXISTS(SELECT 1 FROM media_deletions d JOIN json_each(?) refs ON refs.value=d.src) ${relationGuard} THEN 1 ELSE json('conflict') END AS valid`;
  const batch=[{sql:guard,params:[json,String(pending.length),JSON.stringify(references),...((page==="faq"||page==="foundry"||page==="global"||isSolutionMode(page)||isProductMode(page)||isNewsMode(page)||isBlogMode(page))?[JSON.stringify(originalRows)]:[])]}];
  for(const item of pending)batch.push(item.kind==="text"?{sql:`UPDATE ${config.table} SET content=? WHERE section=? AND locale=?`,params:[item.content,item.section,item.locale!]}:{sql:`UPDATE ${config.media} SET content=? WHERE section=?`,params:[item.content,item.section]});
  const slugHistory = isBlogMode(page) ? { route: "blog-detail", section: "blog_articles", list: "articles" }
    : isNewsMode(page) ? { route: "news-detail", section: "news_articles", list: "articles" }
    : isProductMode(page) ? { route: "product-detail", section: "product_records", list: "products" }
    : isSolutionMode(page) ? { route: "solutions-detail", section: "solution_records", list: "solutions" }
    : undefined;
  if (slugHistory && process.env.SEO_SLUG_HISTORY === "1") {
    const aliases = pending.filter(item => item.section === slugHistory.section && item.locale).flatMap(item => {
      const before = JSON.parse(item.original)[slugHistory.list] as {id:string;slug:string}[];
      const after = new Map((JSON.parse(item.content)[slugHistory.list] as {id:string;slug:string}[]).map(record => [record.id, record.slug]));
      return before.filter(record => record.slug && after.has(record.id) && after.get(record.id) !== record.slug)
        .map(record => ({ locale: item.locale, slug: record.slug, id: record.id }));
    });
    if (aliases.length) batch.push({sql:
      "INSERT INTO seo_slug_aliases (page_id,locale,slug,record_id) SELECT ?,json_extract(value,'$.locale'),json_extract(value,'$.slug'),json_extract(value,'$.id') FROM json_each(?) WHERE 1 ON CONFLICT(page_id,locale,slug) DO UPDATE SET record_id=excluded.record_id",
      params:[slugHistory.route,JSON.stringify(aliases)]});
  }
  await d1({batch});
  return NextResponse.json({ok:true,records:await readContact(),savedAt:new Date().toISOString()});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Kayıt tamamlanamadı."},{status:error instanceof SharedStructureConflict?409:400});}
}

return {GET,PUT};
}
