import "server-only";
import { cache } from "react";
import {d1,revision,validateContent} from "./about-store";
import {applyMedia} from "@/lib/content/shared-media";
import {CONTACT_DEFAULTS,mapCoordinates,type ContactSection} from "@/lib/content/contact";
import {CONTACT_SECTIONS,LOCALES,validMediaUrl,type Locale,type Content,type ContentRecord} from "@/lib/content/about-us";
async function readContactUncached(locale?:Locale):Promise<ContentRecord[]>{const result=await d1({batch:[{sql:"SELECT section,locale,content FROM contact_content"+(locale?" WHERE locale=?":""),params:locale?[locale]:[]},{sql:"SELECT section,content FROM contact_media"}]});return result[0].results.map(row=>{const media=result[1].results.find(item=>item.section===row.section);return {section:row.section,locale:row.locale,content:applyMedia(JSON.parse(row.content),JSON.parse(media?.content??"{}")),revision:revision(row.content),mediaRevision:revision(media?.content??"{}")} ;});}
export function validContactKeys(section:string,locale:string):section is ContactSection{return CONTACT_SECTIONS.some(item=>item.key===section)&&LOCALES.includes(locale as Locale);}
export function validateContactContent(section:ContactSection,content:unknown):asserts content is Content{
 validateContent("global_presence",content);
 function shape(value:unknown,reference:unknown,path:string){
  if(typeof reference==="string"){if(typeof value!=="string")throw new Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(reference)){if(!Array.isArray(value)||value.length>100)throw new Error("Liste yapısı geçersiz.");const flexible=["contacts","officeItems","regions"].includes(path);if(!flexible&&value.length!==reference.length)throw new Error("Sabit kayıt sayısı değiştirilemez.");value.forEach((item,i)=>{shape(item,reference[flexible?0:i],path+"."+i);if(!flexible&&item&&typeof item==="object"&&"id" in item&&item.id!==reference[i].id)throw new Error("Sabit kayıt kimlikleri değiştirilemez.");});return;}
  if(section==="offices"&&(path==="maps"||path==="images.officeMaps")){if(!value||typeof value!=="object"||Array.isArray(value)||Object.keys(value).length>400)throw new Error("Ofis haritaları geçersiz.");for(const [id,item] of Object.entries(value)){if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id))throw new Error("Ofis harita kimliği geçersiz.");shape(item,Object.values(reference as Content)[0],path+"."+id);}return;}
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Bölüm yapısı geçersiz.");const actual=value as Content,expected=reference as Content;if(Object.keys(actual).length!==Object.keys(expected).length)throw new Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(expected))shape(actual[key],item,path?path+"."+key:key);
 }
 shape(content,CONTACT_DEFAULTS.en[section],"");
 const email=(value:unknown,required=false)=>{if((required||value)&&!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).test(String(value)))throw new Error("Geçerli bir e-posta adresi girin.");};
 if(section==="sales_team"){
  const entries=content.regions as Content[],regionIds=new Set<string>();if(entries[0]?.id!=="all")throw new Error("01 / Tümü kartı silinemez veya yeri değiştirilemez.");
  for(const region of entries){const id=String(region.id);if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||id==="global"||regionIds.has(id)||!String(region.label).trim())throw new Error("Bölge kimlikleri benzersiz, bölge yazıları dolu olmalıdır.");regionIds.add(id);}
  const ids=new Set<string>();for(const row of content.contacts as Content[]){if(!/^[a-zA-Z0-9_-]{1,80}$/.test(String(row.id))||ids.has(String(row.id)))throw new Error("Kişi kimliği geçersiz veya tekrarlanıyor.");ids.add(String(row.id));if(!String(row.name).trim()||(row.region!=="global"&&(!regionIds.has(String(row.region))||row.region==="all")))throw new Error("“"+row.name+"” için kayıtlı bir satış bölgesi seçin. Kullanılan bölgeyi silmeden önce kişilerini başka bölgeye taşıyın veya silin.");email(row.email,true);}
 }

 if(section==="headquarters")email((content.email as Content).text,true);
 if(section==="offices"){
  const ids=new Set<string>(),maps=content.maps as Content,photos=(content.images as Content).officeMaps as Content;
  if(Object.keys(maps).length!==Object.keys(photos).length||Object.keys(maps).some(id=>!(id in photos)))throw new Error("Ofis haritaları ve görselleri eşleşmelidir.");
  for(const office of content.officeItems as Content[]){const id=String(office.id);if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||ids.has(id)||!String(office.title).trim())throw new Error("Ofis kimlikleri benzersiz, ofis adları dolu olmalıdır.");ids.add(id);if(!(id in maps)||!(id in photos))throw new Error("Ofis için ortak harita ve görsel alanı oluşturulmalıdır.");email((office.email as Content).text);}
 }

 if(content.maps){for(const map of Object.values(content.maps as Content) as Content[]){if(!["interactive","image"].includes(String(map.mode)))throw new Error("Harita gösterimi geçersiz.");if((section==="headquarters"||map.coordinates)&&!mapCoordinates(String(map.coordinates)))throw new Error("Harita konumunu geçerli enlem,boylam olarak girin.");}}
 function images(value:unknown){if(typeof value==="string"){if(value&&!validMediaUrl(value))throw new Error("Geçerli bir görsel seçin.");}else if(value&&typeof value==="object")Object.values(value).forEach(images);}
 if(content.images)images(content.images);
}

export const readContact = cache(readContactUncached);
