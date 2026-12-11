import "server-only";
import {d1,revision,validateContent} from "./about-store";
import {applyMedia,withoutMedia} from "@/lib/content/shared-media";
import {SEMPA_GLOBAL_DEFAULT,type SempaGlobalContent} from "@/lib/content/sempa-global";
import {validMediaUrl,type Content,type ContentRecord} from "@/lib/content/about-us";
export async function readSempaGlobal():Promise<ContentRecord[]>{
 const result=await d1({batch:[{sql:"SELECT section,locale,content FROM component_content WHERE section='sempa-global'"},{sql:"SELECT section,content FROM component_media WHERE section='sempa-global'"}]});
 const media=result[1].results[0];
 return result[0].results.map(row=>({section:"global_presence",locale:row.locale,content:applyMedia(JSON.parse(row.content),JSON.parse(media?.content??"{}")),revision:revision(row.content),mediaRevision:revision(media?.content??"{}")}));
}
export function validateSempaGlobal(content:Content):asserts content is Content&SempaGlobalContent{
 validateContent("global_presence",content);
 function sameShape(value:unknown,reference:unknown){if(typeof reference==="string"){if(typeof value!=="string"||value.length>4000)throw new Error("Metin veya görsel alanı geçersiz.");return;}if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Bileşen yapısı geçersiz.");const expected=reference as Content,actual=value as Content;if(Object.keys(actual).length!==Object.keys(expected).length)throw new Error("Bileşen alanları değiştirilemez.");for(const [key,item] of Object.entries(expected))sameShape(actual[key],item);}
 sameShape(content,SEMPA_GLOBAL_DEFAULT);
 const href=String(((content.join as Content).button as Content).href);if(!href||(!href.startsWith("#")&&!validMediaUrl(href)))throw Error("Geçerli bir Apply bağlantısı seçin.");
 const images=content.images as Content,videos=content.videos as Content;
 if(!validMediaUrl(String(images.forklift))||!validMediaUrl(String((videos.world as Content).src)))throw new Error("Geçerli bir görsel veya video seçin.");
 if(!(withoutMedia(content).heading as Content).title)throw new Error("Başlık boş bırakılamaz.");
}
