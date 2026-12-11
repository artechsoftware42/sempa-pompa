import {validateSharedListPayload,SharedStructureConflict} from "@/lib/server/shared-list-payload";
import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/server/admin-auth";
import { d1, revision } from "@/lib/server/about-store";
import {deletedMedia,mediaReferences,ensureDeletionTable} from "@/lib/server/media-usage";
import {readContact,validContactKeys,validateContactContent} from "@/lib/server/contact-store";
import type {ContactSection} from "@/lib/content/contact";
import {applyMedia,withoutMedia} from "@/lib/content/shared-media";
import {CONTACT_SECTIONS,type Content,type Locale} from "@/lib/content/about-us";
export async function GET(){
 if(!await isAdmin())return NextResponse.json({error:"Oturum gerekli."},{status:401});
 try{return NextResponse.json({records:await readContact()},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"İçerikler alınamadı."},{status:502});}
}
type Update={section:ContactSection;locale:Locale;content:Content;revision:string};
type MediaUpdate={section:ContactSection;content:Content;revision:string};
const conflict=()=>NextResponse.json({error:"Bir içerik başka bir oturumda değişti. Sayfayı yenileyip yeniden deneyin. Taslaklarınız korunuyor."},{status:409});
export async function PUT(request:Request){
 if(!await isAdmin())return NextResponse.json({error:"Oturum süresi doldu. Yeniden giriş yapın."},{status:401});
 if(!sameOrigin(request))return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 try{
  if(Number(request.headers.get("content-length"))>2*1024*1024)throw new Error("İçerik çok büyük.");
  const body=await request.json();
  let updates:Update[]=Array.isArray(body.updates)?body.updates:body.section?[body]:[];
  const mediaUpdates:MediaUpdate[]=Array.isArray(body.mediaUpdates)?body.mediaUpdates:[];
  if((!updates.length&&!mediaUpdates.length)||updates.length>20||mediaUpdates.length>5)throw new Error("Kayıt sayısı geçersiz.");
  const results=await d1({batch:[{sql:"SELECT section,locale,content FROM contact_content"},{sql:"SELECT section,content FROM contact_media"}]});
  const originalRows=results[0].results,mediaRows=results[1].results;
  updates=validateSharedListPayload("contact",originalRows,mediaRows,updates,mediaUpdates,body.listOperations);
  const pending:{kind:string;section:ContactSection;locale?:Locale;content:string;original:string}[]=[];const seen=new Set<string>();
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
   validateContactContent(row.section as ContactSection,applyMedia(JSON.parse(text?.content??row.content),JSON.parse(shared)));
  }
  const references=mediaReferences(pending.map(item=>JSON.parse(item.content)));
  await ensureDeletionTable();
  if(await deletedMedia(references))return NextResponse.json({error:"Seçilen dosyalardan biri kütüphaneden silinmiş. Görseller alanından yeni bir dosya seçin."},{status:409});
  const json=JSON.stringify(pending);
  // D1 executes the batch as a transaction: the guard fails before any writes on a stale revision.
  const guard=`WITH pending AS (SELECT json_extract(value,'$.kind') AS kind,json_extract(value,'$.section') AS section,json_extract(value,'$.locale') AS locale,json_extract(value,'$.original') AS original FROM json_each(?))
  SELECT CASE WHEN ((SELECT COUNT(*) FROM contact_content a JOIN pending p ON p.kind='text' AND p.section=a.section AND p.locale=a.locale AND p.original=a.content)+(SELECT COUNT(*) FROM contact_media a JOIN pending p ON p.kind='media' AND p.section=a.section AND p.original=a.content))=CAST(? AS INTEGER) AND NOT EXISTS(SELECT 1 FROM media_deletions d JOIN json_each(?) refs ON refs.value=d.src) THEN 1 ELSE json('conflict') END AS valid`;
  const batch=[{sql:guard,params:[json,String(pending.length),JSON.stringify(references)]}];
  for(const item of pending)batch.push(item.kind==="text"?{sql:"UPDATE contact_content SET content=? WHERE section=? AND locale=?",params:[item.content,item.section,item.locale!]}:{sql:"UPDATE contact_media SET content=? WHERE section=?",params:[item.content,item.section]});
  await d1({batch});
  return NextResponse.json({ok:true,records:await readContact(),savedAt:new Date().toISOString()});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Kayıt tamamlanamadı."},{status:error instanceof SharedStructureConflict?409:400});}
}
