import defaults from "./global-defaults.json";
import {type Content,type JsonValue,validMediaUrl} from "./about-us";
import {withoutMedia} from "./shared-media";
export function isGlobalAddable(path:string){return /^case_studies\.(tr|en|es|ru)\.(sectors|projects)$/.test(path);}
export function newGlobalItem(field:string,sectorId:string):Content{
 if(field==="sectors")return {id:crypto.randomUUID(),label:""};
 return {id:crypto.randomUUID(),country:"",year:"",category:"",description:"",sectorId,href:"/news",hover:{title:"",model:"",summary:"",specification:""}};
}
export function syncGlobalMedia(section:string,content:Content,others:Content[]):Content{
 if(section!=="case_studies")return content;
 const ids=new Set([content,...others].flatMap(item=>(item.projects as Content[]??[]).map(project=>String(project.id))));
 const images=content.images as Content??{},old=images.projectImages as Content??{};
 return {...content,images:{...images,projectImages:Object.fromEntries([...ids].map(id=>[id,old[id]??"/global/sector-img.jpg"]))}};
}
export function validGlobalLink(value:string){return !value||value.startsWith("#")||validMediaUrl(value);}
export function validateGlobalContent(section:string,input:unknown):asserts input is Content{
 if(!Object.hasOwn(defaults.en,section)||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>150000)throw Error("Bölüm yapısı geçersiz.");
 const content=input as Content,reference=(defaults.en as unknown as Record<string,Content>)[section];
 if(section==="global_presence"){if(Object.keys(content).length)throw Error("Bu bölüm ortak Sempa Global editöründen yönetilir.");return;}
 function shape(value:JsonValue,expected:JsonValue,path:string){
  if(typeof expected==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(expected)){
   if(!Array.isArray(value)||value.length>50)throw Error("Liste en fazla 50 kayıt içerebilir.");
   const flexible=section==="case_studies"&&["sectors","projects"].includes(path);
   if(!flexible&&value.length!==expected.length)throw Error("Sabit kart sayısı değiştirilemez.");
   const ids=new Set<string>();
   value.forEach((item,i)=>{shape(item,expected[flexible?0:i],path+"."+i);if(item&&typeof item==="object"&&!Array.isArray(item)&&"id" in item){const id=String(item.id);if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||["all","__proto__","constructor","prototype"].includes(id)||ids.has(id))throw Error("Kart kimliği geçersiz veya tekrarlanıyor.");ids.add(id);if(!flexible&&id!==(expected[i] as Content).id)throw Error("Sabit kart kimliği değiştirilemez.");}});return;
  }
  if(!value||typeof value!=="object"||Array.isArray(value)||!expected||typeof expected!=="object")throw Error("Alan yapısı geçersiz.");
  const actual=value as Content,model=expected as Content;
  if(Object.keys(actual).length!==Object.keys(model).length)throw Error("Sabit alanlar değiştirilemez.");
  for(const [key,item] of Object.entries(model))shape(actual[key],item,path?path+"."+key:key);
 }
 shape(withoutMedia(section==="export_inquiry"?{...content,submission:{...defaults.en.export_inquiry.submission,...content.submission as Content}}:content),withoutMedia(reference),"");
 if(!String((content.heading as Content)?.title??"").trim())throw Error("Başlık boş bırakılamaz.");
 if(section==="case_studies"){
  const ids=new Set((content.sectors as Content[]).map(sector=>sector.id));
  for(const sector of content.sectors as Content[])if(!String(sector.label).trim())throw Error("Sektör adı boş bırakılamaz.");
  for(const project of content.projects as Content[]){if(!ids.has(project.sectorId))throw Error("Her proje kayıtlı bir sektöre bağlı olmalıdır. Kullanılan sektörü silmeden önce projelerini taşıyın veya silin.");if(!String(project.country).trim()||!String(project.description).trim())throw Error("Proje ülkesi ve açıklaması boş bırakılamaz.");}
  for(const project of content.projects as Content[])if(!validGlobalLink(String(project.href)))throw Error("Proje butonu bağlantısı geçersiz.");
 }
 function media(value:JsonValue,allowEmpty=false){if(typeof value==="string"){if((!value&&!allowEmpty)||(value&&!validMediaUrl(value)))throw Error("Geçerli bir dosya seçin.");}else if(value&&typeof value==="object"&&!Array.isArray(value)){if(Object.keys(value).length>200)throw Error("Görsel sayısı geçersiz.");for(const [key,item] of Object.entries(value)){if(!/^[a-zA-Z0-9_-]{1,80}$/.test(key)||["__proto__","constructor","prototype"].includes(key))throw Error("Görsel kimliği geçersiz.");media(item,allowEmpty);}}else throw Error("Görsel alanı geçersiz.");}
 for(const group of ["images","files"]){
  const expected=reference[group] as Content|undefined,actual=content[group] as Content|undefined;
  if(!expected){if(actual)throw Error("Görsel grubu değiştirilemez.");continue;}
  if(!actual||Array.isArray(actual)||Object.keys(actual).sort().join()!==Object.keys(expected).sort().join())throw Error("Görsel alanları değiştirilemez.");
  for(const [key,value] of Object.entries(actual)){if(key!=="projectImages"&&typeof expected[key]==="object"&&Object.keys(value as Content).sort().join()!==Object.keys(expected[key] as Content).sort().join())throw Error("Sabit ikonlar değiştirilemez.");media(value,group==="files");}
 }
 if(section==="case_studies")for(const project of content.projects as Content[])if(!((content.images as Content).projectImages as Content)[String(project.id)])throw Error("Her proje için ortak bir görsel seçin.");
}
