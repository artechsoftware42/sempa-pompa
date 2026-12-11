import {NextResponse} from "next/server";
import {isAdmin,sameOrigin} from "@/lib/server/admin-auth";
import {d1,revision} from "@/lib/server/about-store";
import {readSempaGlobal,validateSempaGlobal} from "@/lib/server/sempa-global-store";
import {applyMedia,withoutMedia} from "@/lib/content/shared-media";
import {ensureDeletionTable,deletedMedia,mediaReferences} from "@/lib/server/media-usage";
import {LOCALES,type Locale} from "@/lib/content/about-us";
export async function GET(){if(!await isAdmin())return NextResponse.json({error:"Oturum gerekli."},{status:401});try{return NextResponse.json({records:await readSempaGlobal()},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"Bileşen verileri alınamadı."},{status:502});}}
export async function PUT(request:Request){
 if(!await isAdmin())return NextResponse.json({error:"Oturum gerekli."},{status:401});if(!sameOrigin(request))return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 try{
 if(Number(request.headers.get("content-length"))>300000)throw new Error("İçerik çok büyük.");
 const body=await request.json(),updates=body.updates??[],mediaUpdates=body.mediaUpdates??[];
 if(!Array.isArray(updates)||!Array.isArray(mediaUpdates)||updates.length>4||mediaUpdates.length>1||!updates.length&&!mediaUpdates.length)throw new Error("Kayıt sayısı geçersiz.");
 const result=await d1({batch:[{sql:"SELECT section,locale,content FROM component_content WHERE section='sempa-global'"},{sql:"SELECT section,content FROM component_media WHERE section='sempa-global'"}]});
 const rows=result[0].results,shared=result[1].results[0];const pending:{kind:string;locale?:Locale;content:string;original:string}[]=[];const seen=new Set<string>();
 const conflict=()=>NextResponse.json({error:"Bileşen başka bir oturumda değişti. Taslaklarınızı koruyarak sayfayı yenileyin."},{status:409});
 for(const item of updates){if(!LOCALES.includes(item.locale)||seen.has(item.locale)||item.section!=="global_presence")throw new Error("Dil kaydı geçersiz.");seen.add(item.locale);const original=rows.find(row=>row.locale===item.locale);if(!original||revision(original.content)!==item.revision)return conflict();pending.push({kind:"text",locale:item.locale,content:JSON.stringify(withoutMedia(item.content)),original:original.content});}
 if(mediaUpdates.length){const item=mediaUpdates[0];if(item.section!=="global_presence"||!item.content||Object.keys(item.content).sort().join(",")!=="images,videos")throw new Error("Görsel alanları geçersiz.");if(!shared||revision(shared.content)!==item.revision)return conflict();pending.push({kind:"media",content:JSON.stringify(item.content),original:shared.content});}
 for(const row of rows){const text=pending.find(item=>item.kind==="text"&&item.locale===row.locale),media=pending.find(item=>item.kind==="media");validateSempaGlobal(applyMedia(JSON.parse(text?.content??row.content),JSON.parse(media?.content??shared.content)));}
 const refs=mediaReferences(pending.map(item=>JSON.parse(item.content)));await ensureDeletionTable();if(await deletedMedia(refs))return NextResponse.json({error:"Seçilen dosya silinmiş. Yeni bir dosya seçin."},{status:409});
 const guard=`WITH pending AS(SELECT json_extract(value,'$.kind') AS kind,json_extract(value,'$.locale') AS locale,json_extract(value,'$.original') AS original FROM json_each(?)) SELECT CASE WHEN ((SELECT COUNT(*) FROM component_content a JOIN pending p ON p.kind='text' AND p.locale=a.locale AND p.original=a.content WHERE a.section='sempa-global')+(SELECT COUNT(*) FROM component_media a JOIN pending p ON p.kind='media' AND p.original=a.content WHERE a.section='sempa-global'))=CAST(? AS INTEGER) AND NOT EXISTS(SELECT 1 FROM media_deletions d JOIN json_each(?) refs ON refs.value=d.src) THEN 1 ELSE json('conflict') END AS valid`;
 const batch=[{sql:guard,params:[JSON.stringify(pending),String(pending.length),JSON.stringify(refs)]}];
 for(const item of pending)batch.push(item.kind==="text"?{sql:"UPDATE component_content SET content=? WHERE section='sempa-global' AND locale=?",params:[item.content,item.locale!]}:{sql:"UPDATE component_media SET content=? WHERE section='sempa-global'",params:[item.content]});
 await d1({batch});return NextResponse.json({ok:true,records:await readSempaGlobal(),savedAt:new Date().toISOString()});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Kayıt tamamlanamadı."},{status:400});}
}
