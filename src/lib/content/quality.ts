import defaults from "./quality-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
export function newQualityItem(path:string):JsonValue{
 const section=path.split(".")[0],field=path.split(".").at(-1);if(field!=="cards")return "";
 const sample=(defaults.en as unknown as Record<string,Content>)[section],card=structuredClone((sample.cards as Content[])[0]);card.id=crypto.randomUUID();for(const key of ["title","description","equipment","caption","signatoryRole","signatory"])if(key in card)card[key]="";return card;
}
export function syncQualityMedia(section:string,content:Content):Content{
 if(section==="hero"||!Array.isArray(content.cards))return content;
 const result=structuredClone(content),old=content.images as Content??{},ids=(content.cards as Content[]).map(card=>String(card.id));
 if(section==="certificates")result.images={icons:Object.fromEntries(ids.map(id=>[id,(old.icons as Content??{})[id]??"/quality/ISO.png"])),loadMoreIcon:old.loadMoreIcon??"/quality/icons/load-more.svg"};
 else result.images=Object.fromEntries(ids.map(id=>[id,old[id]??(section==="inspection"?"/quality/Kalite kontrol-01.webp":"/quality/policy.webp")]));return result;
}
export function validateQuality(section:string,input:unknown):asserts input is Content{
 const sample=(defaults.en as unknown as Record<string,Content>)[section];if(!sample||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>350000)throw Error("Quality bölüm yapısı geçersiz.");
 function shape(value:JsonValue,model:JsonValue,path:string){
  if(typeof model==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");return;}
  if(Array.isArray(model)){const flexible=!(section==="hero"&&path==="cards");if(!Array.isArray(value)||value.length>100||(!flexible&&value.length!==model.length))throw Error("Sabit kartların sayısı değiştirilemez.");const ids=new Set<string>();value.forEach((item,i)=>{shape(item,model[flexible?0:i],path+"."+i);if(item&&typeof item==="object"&&!Array.isArray(item)){const id=item.id;if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||["constructor","prototype","__proto__"].includes(id)||ids.has(id))throw Error("Kart kimliği benzersiz olmalıdır.");ids.add(id);if(!flexible&&id!==(model[i] as Content).id)throw Error("Sabit kartların kimlikleri değiştirilemez.");}});return;}
  if(!value||!model||typeof value!=="object"||typeof model!=="object"||Array.isArray(value)||Object.keys(value).sort().join()!==Object.keys(model).sort().join())throw Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(model))shape((value as Content)[key],item,path?path+"."+key:key);
 }
 const c=input as Content;const text=(v:Content)=>Object.fromEntries(Object.entries(v).filter(([key])=>key!=="images"));shape(text(c),text(sample),"");
 const expected=(section==="hero"?sample.images:syncQualityMedia(section,c).images) as Content,actual=c.images as Content;if(!actual||typeof actual!=="object"||Array.isArray(actual)||Object.keys(actual).sort().join()!==Object.keys(expected).sort().join())throw Error("Ortak görseller kartlarla eşleşmeli.");
 function images(value:JsonValue){if(typeof value==="string"){if(!value||!validMediaUrl(value))throw Error("Geçerli bir görsel seçin.");}else if(value&&typeof value==="object"&&!Array.isArray(value))Object.values(value).forEach(images);else throw Error("Görsel alanı geçersiz.");}
 if(section==="certificates"&&Object.keys((actual.icons??{}) as Content).sort().join()!==Object.keys(expected.icons as Content).sort().join())throw Error("Sertifika ikonları kartlarla eşleşmeli.");images(actual);
 if(section==="hero"&&!String((c.heading as Content).title).trim())throw Error("Başlık boş bırakılamaz.");
}
