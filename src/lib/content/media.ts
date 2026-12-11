import defaults from "./media-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
export function newMediaItem(path:string):Content{
 if(path.includes(".media.images."))return {id:crypto.randomUUID(),src:"/media/media-photo01.jpg"};
 const section=path.split(".")[0],sample=(defaults.en as unknown as Record<string,Content>)[section];
 const item=structuredClone((sample.cards as Content[])[0]);item.id=crypto.randomUUID();for(const key of ["title","description"])item[key]="";return item;
}
export function syncMediaAssets(section:string,content:Content):Content{
 if(!Array.isArray(content.cards))return content;const sample=(defaults.en as unknown as Record<string,Content>)[section];const first=String((sample.cards as Content[])[0].id),result=structuredClone(content);
 for(const group of ["images","videos","files"]){if(!sample[group])continue;const old=(result[group]??{}) as Content,model=sample[group] as Content;
  result[group]=Object.fromEntries([...Object.entries(old).filter(([key])=>key==="brandIcon"),...(content.cards as Content[]).map(card=>{const id=String(card.id);return [id,old[id]??structuredClone(model[first])];})]);
 }
 return result;
}
export function validateMediaContent(section:string,input:unknown):asserts input is Content{
 const sample=(defaults.en as unknown as Record<string,Content>)[section];if(!sample||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>350000)throw Error("Medya bölüm yapısı geçersiz.");
 function shape(value:JsonValue,model:JsonValue,path:string){
  if(typeof model==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");if(path.endsWith(".href")&&value&&!value.startsWith("#")&&!validMediaUrl(value))throw Error("Geçerli bir bağlantı seçin.");return;}
  if(Array.isArray(model)){if(!Array.isArray(value)||value.length>100)throw Error("Liste en fazla 100 kayıt içerebilir.");const ids=new Set<string>();for(const item of value){shape(item,model[0],path+".item");const id=(item as Content).id;if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||["constructor","prototype","__proto__"].includes(id)||ids.has(id))throw Error("Kart kimlikleri benzersiz olmalıdır.");ids.add(id);}return;}
  if(!value||typeof value!=="object"||Array.isArray(value)||!model||typeof model!=="object"||Object.keys(value).sort().join()!==Object.keys(model).sort().join())throw Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(model))shape((value as Content)[key],item,path?path+"."+key:key);
 }
 const content=input as Content;
 const text=Object.fromEntries(Object.entries(content).filter(([key])=>!["images","files","videos"].includes(key))) as Content,reference=Object.fromEntries(Object.entries(sample).filter(([key])=>!["images","files","videos"].includes(key))) as Content;shape(text,reference,"");
 function asset(value:JsonValue){if(typeof value==="string"){if(value&&!validMediaUrl(value))throw Error("Geçerli bir dosya seçin.");}else if(Array.isArray(value)){const ids=new Set<string>();for(const photo of value){if(!photo||typeof photo!=="object"||Array.isArray(photo)||Object.keys(photo).sort().join()!=="id,src"||typeof photo.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(photo.id)||ids.has(photo.id)||typeof photo.src!=="string")throw Error("Albüm görseli geçersiz.");ids.add(photo.id);asset(photo.src);}if(value.length>100)throw Error("Albüm en fazla 100 fotoğraf içerebilir.");}else if(value&&typeof value==="object")Object.values(value).forEach(asset);else throw Error("Görsel alanı geçersiz.");}
 for(const group of ["images","files","videos"]){if(!sample[group]){if(content[group])throw Error("Bilinmeyen görsel alanı.");continue;}const actual=content[group];if(!actual||typeof actual!=="object"||Array.isArray(actual))throw Error("Ortak görseller eksik.");const expected=content.cards?(content.cards as Content[]).map(card=>String(card.id)):Object.keys(sample[group] as Content);if(section==="video"&&group==="images")expected.push("brandIcon");if(Object.keys(actual).sort().join()!==expected.sort().join())throw Error("Kartların ortak dosyaları eşleşmiyor.");asset(actual);}
}
