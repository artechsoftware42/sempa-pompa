import "server-only";
import { cache } from "react";
import {d1,revision,validateContent} from "./about-store";
import {applyMedia} from "@/lib/content/shared-media";
import {CAREER_DEFAULTS,type CareerSection} from "@/lib/content/career";
import {CAREER_SECTIONS,LOCALES,validMediaUrl,type Locale,type Content,type ContentRecord} from "@/lib/content/about-us";
async function readCareerUncached(locale?:Locale):Promise<ContentRecord[]>{
 const result=await d1({batch:[{sql:"SELECT section,locale,content FROM career_content"+(locale?" WHERE locale=?":"")+" ORDER BY CASE section WHEN 'hero' THEN 0 WHEN 'vacancies' THEN 1 ELSE 2 END",params:locale?[locale]:[]},{sql:"SELECT section,content FROM career_media"}]});
 return result[0].results.map(row=>{const media=result[1].results.find(item=>item.section===row.section);return {section:row.section,locale:row.locale,content:applyMedia(JSON.parse(row.content),JSON.parse(media?.content??"{}")),revision:revision(row.content),mediaRevision:revision(media?.content??"{}")} ;});
}
export function validCareerKeys(section:string,locale:string):section is CareerSection{return CAREER_SECTIONS.some(item=>item.key===section)&&LOCALES.includes(locale as Locale);}
export function validateCareerContent(section:CareerSection,content:unknown):asserts content is Content{
 validateContent("global_presence",content);
 const sample=CAREER_DEFAULTS.en[section];
 function shape(value:unknown,reference:unknown,path:string){
  if(typeof reference==="number"){if(typeof value!=="number"||!Number.isInteger(value)||value<1||value>100)throw new Error("Seçim sınırı 1–100 arasında bir tam sayı olmalıdır.");return;}
  if(typeof reference==="string"){if(typeof value!=="string")throw new Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(reference)){
   if(!Array.isArray(value))throw new Error("Liste yapısı geçersiz.");
   const flexible=path==="positions"||path.endsWith(".keywords")||["target.options","education.level.options","education.experience.options","competencies.options"].includes(path);if(!flexible&&value.length!==reference.length)throw new Error("Formun sabit seçenek sayısı değiştirilemez.");
   if(value.length>100)throw new Error("En fazla 100 kayıt eklenebilir.");
   value.forEach((item,i)=>{shape(item,reference[flexible?0:i],path+"."+i);if(!flexible&&item&&typeof item==="object"&&"id" in item&&item.id!==reference[i].id)throw new Error("Form seçenek anahtarları değiştirilemez.");});return;
  }
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Bölüm yapısı geçersiz.");
  const actual=value as Content,expected=reference as Content;if(Object.keys(actual).length!==Object.keys(expected).length)throw new Error("Sabit alanlar değiştirilemez.");
  for(const [key,item] of Object.entries(expected))shape(actual[key],item,path?path+"."+key:key);
 }
 shape(content,sample,"");
 if(section==="vacancies"){const href=String((content.button as Content).href);if(!href||(!href.startsWith("#")&&!validMediaUrl(href)))throw Error("Geçerli bir Apply bağlantısı seçin.");}
 if(section==="application"){
  const a=content as unknown as typeof CAREER_DEFAULTS.en.application;
  for(const options of [a.target.options,a.education.level.options,a.education.experience.options,a.competencies.options]){const ids=new Set<string>();for(const option of options){if(!option.id.trim()||option.id.length>100||/[\x00-\x1f\x7f]/.test(option.id)||ids.has(option.id)||!option.label.trim())throw new Error("Seçenek kimlikleri benzersiz, seçenek yazıları dolu olmalıdır.");ids.add(option.id);}}
 }

 if(!((content.heading as Content)?.title as string)?.trim())throw new Error("Başlık boş bırakılamaz.");
 if(section==="vacancies"){
  const ids=new Set<string>();for(const row of content.positions as Content[]){if(!/^[a-zA-Z0-9_-]{1,80}$/.test(String(row.id))||ids.has(String(row.id)))throw new Error("Pozisyon kimliği geçersiz veya tekrarlanıyor.");ids.add(String(row.id));for(const field of ["title","department","employmentType","location"])if(!String(row[field]).trim())throw new Error("Pozisyon adı, departman, çalışma türü ve konum boş bırakılamaz.");}
 }
 if(section==="application"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String((content.submission as Content).email)))throw new Error("Geçerli bir insan kaynakları e-postası girin.");
}

export const readCareer = cache(readCareerUncached);
