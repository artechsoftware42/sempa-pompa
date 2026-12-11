import defaults from "./green-pump-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
export function validateGreenPump(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];
 if(!model||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>150000)throw Error("Green Pump bölüm yapısı geçersiz.");
 function shape(value:JsonValue,expected:JsonValue,path:string){
  if(typeof expected==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");if(path.includes("images.")||path.includes("videos.")){if(!value||!validMediaUrl(value))throw Error("Geçerli bir görsel veya video seçin.");}if(path.endsWith(".href")&&value&&!value.startsWith("#")&&!validMediaUrl(value))throw Error("Buton bağlantısı geçersiz.");return;}
  if(Array.isArray(expected)){
   if(!Array.isArray(value)||value.length>50)throw Error("Liste en fazla 50 kayıt içerebilir.");
   const flexible=(section==="energy_efficiency"&&path==="left.tags")||(section==="sustainable_manufacturing"&&path==="benefits");
   if(!flexible&&value.length!==expected.length)throw Error("Mor kartların sayısı değiştirilemez.");
   const ids=new Set<string>();value.forEach((item,i)=>{shape(item,expected[flexible?0:i],path+"."+i);if(item&&typeof item==="object"&&!Array.isArray(item)&&"id" in item){if(typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||["__proto__","constructor","prototype"].includes(item.id)||ids.has(item.id))throw Error("Kart kimlikleri benzersiz olmalıdır.");ids.add(item.id);if(!flexible&&item.id!==(expected[i] as Content).id)throw Error("Sabit kartların sırası değiştirilemez.");}});return;
  }
  if(!value||typeof value!=="object"||Array.isArray(value)||!expected||typeof expected!=="object")throw Error("Bölüm alanı geçersiz.");
  const v=value as Content,e=expected as Content;if(Object.keys(v).sort().join()!==Object.keys(e).sort().join())throw Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(e))shape(v[key],item,path?path+"."+key:key);
 }
 shape(input as Content,model,"");
 if(section==="sustainable_manufacturing")for(const item of (input as Content).benefits as Content[])if(!String(item.title).trim())throw Error("Kaydırma kartı başlığı boş bırakılamaz.");
}
