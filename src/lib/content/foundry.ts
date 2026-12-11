import {analyticsList,newAnalyticsItem,validateAnalytics} from "./foundry-analytics";
import defaults from "./foundry-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
import {withoutMedia} from "./shared-media";
export const FOUNDRY_ADDABLE_PATHS=new Set(["production_capacity.rows","printing.cards","materials.inHouse.items","materials.partner.items","casting_examples.filters","casting_examples.parts","quality_documentation.rows","quality_documentation.packageOptions"]);
export function foundryListPath(path:string){return path.replace(/\.(tr|en|es|ru)(?=\.|$)/,"");}
export function isFoundryAddable(path:string){return FOUNDRY_ADDABLE_PATHS.has(foundryListPath(path))||(path.startsWith("engineering_analytics.")&&analyticsList(foundryListPath(path).split(".").slice(1)));}
export function newFoundryItem(path:string):JsonValue{
 if(path.startsWith("engineering_analytics."))return newAnalyticsItem(path);
 const normalized=foundryListPath(path),[section,...keys]=normalized.split(".");
 let value:JsonValue=(defaults.en as unknown as Record<string,Content>)[section];
 for(const key of keys)value=(value as Content)[key];
 const sample=Array.isArray(value)?value[0]:"";
 function blank(value:JsonValue,key=""):JsonValue{if(Array.isArray(value))return value.map(item=>blank(item));if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,k==="id"?crypto.randomUUID():blank(v,k)]));return key==="filterId"?"filter-1":typeof value==="string"?"":value;}
 return blank(sample);
}
export function syncFoundryMedia(section:string,content:Content,others:Content[]):Content{
 const field=section==="printing"?"cards":section==="casting_examples"?"parts":null;
 if(!field)return content;
 const bucket=section==="printing"?"cardImages":"partImages";
 const ids=new Set([content,...others].flatMap(item=>((item[field]??[]) as Content[]).map(card=>String(card.id))));
 const images=content.images as Content??{},old=images[bucket] as Content??{};
 return {...content,images:{...images,[bucket]:Object.fromEntries([...ids].map(id=>[id,old[id]??"/foundry/image.webp"]))}};
}
export function validateFoundryContent(section:string,input:unknown):asserts input is Content{
 if(!Object.hasOwn(defaults.en,section)||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>150000)throw Error("Bölüm yapısı geçersiz.");
 const content=input as Content,reference=(defaults.en as unknown as Record<string,Content>)[section];
 if(section==="engineering_analytics"){validateAnalytics(withoutMedia(content));if(!content.images||typeof (content.images as Content).metrology!=="string"||!validMediaUrl(String((content.images as Content).metrology)))throw Error("Metroloji görseli seçilmelidir.");return;}
 function shape(value:JsonValue,expected:JsonValue,path:string){
  if(typeof expected==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(expected)){
   if(!Array.isArray(value)||value.length>50)throw Error("Liste en fazla 50 kayıt içerebilir.");
   const flexible=FOUNDRY_ADDABLE_PATHS.has(section+"."+path);
   if(!flexible&&value.length!==expected.length)throw Error("Sabit kart veya sütun sayısı değiştirilemez.");
   const ids=new Set<string>();
   value.forEach((item,i)=>{shape(item,expected[flexible?0:i],path+"."+i);if(item&&typeof item==="object"&&!Array.isArray(item)&&"id" in item){const id=String(item.id);if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||ids.has(id))throw Error("Kart kimliği geçersiz veya tekrarlanıyor.");ids.add(id);if(!flexible&&id!==(expected[i] as Content).id)throw Error("Sabit kart kimliği değiştirilemez.");}});return;
  }
  if(!value||typeof value!=="object"||Array.isArray(value)||!expected||typeof expected!=="object")throw Error("Alan yapısı geçersiz.");
  const actual=value as Content,model=expected as Content;
  if(Object.keys(actual).length!==Object.keys(model).length)throw Error("Sabit alanlar değiştirilemez.");
  for(const [key,item] of Object.entries(model))shape(actual[key],item,path?path+"."+key:key);
 }
 shape(withoutMedia(content),withoutMedia(reference),"");
 if(!(content.heading as Content)?.title?.toString().trim())throw Error("Başlık boş bırakılamaz.");
 if(section==="casting_examples"){
  const ids=new Set((content.filters as Content[]).map(filter=>filter.id));
  if(ids.has("all"))throw Error("Tümü filtresinin kimliği başka bir filtrede kullanılamaz.");
  for(const part of content.parts as Content[])if(!ids.has(part.filterId))throw Error("Her döküm parçası kayıtlı bir filtreye bağlı olmalıdır. Kullanılan filtreyi silmeden önce parçalarını taşıyın veya silin.");
  const href=(content.empty as Content).href;if(typeof href!=="string"||!validMediaUrl(href))throw Error("İletişim bağlantısı geçersiz.");
 }
 function media(value:JsonValue){if(typeof value==="string"){if(!value||!validMediaUrl(value))throw Error("Geçerli bir dosya seçin.");}else if(value&&typeof value==="object"&&!Array.isArray(value)){if(Object.keys(value).length>200)throw Error("Görsel sayısı geçersiz.");for(const [key,item] of Object.entries(value)){if(!/^[a-zA-Z0-9_-]{1,80}$/.test(key))throw Error("Görsel kimliği geçersiz.");media(item);}}else throw Error("Görsel alanı geçersiz.");}
 for(const group of ["images","videos","files"]){
  const expected=reference[group] as Content|undefined,actual=content[group] as Content|undefined;
  if(!expected){if(actual)throw Error("Görsel grubu değiştirilemez.");continue;}
  if(!actual||Array.isArray(actual)||Object.keys(actual).sort().join()!==Object.keys(expected).sort().join())throw Error("Görsel alanları değiştirilemez.");
  for(const [key,value] of Object.entries(actual)){
   if(!["cardImages","partImages"].includes(key)&&typeof expected[key]==="object"&&Object.keys(value as Content).sort().join()!==Object.keys(expected[key] as Content).sort().join())throw Error("Sabit ikonlar değiştirilemez.");
   media(value);
  }
 }
 if(section==="printing"||section==="casting_examples"){
  const field=section==="printing"?"cards":"parts",bucket=section==="printing"?"cardImages":"partImages",images=(content.images as Content)[bucket] as Content;
  for(const item of content[field] as Content[])if(!images[String(item.id)])throw Error("Her kart için ortak bir görsel seçin.");
 }
}
